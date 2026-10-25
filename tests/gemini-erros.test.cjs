const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

const arquivo = require('node:path').join(__dirname, '../src/server/shared/services/geminiErrors.ts');
const codigo = ts.transpileModule(fs.readFileSync(arquivo, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const exportsServico = {};
vm.runInNewContext(codigo, { exports: exportsServico }, { filename: arquivo });
const { diagnosticarErroGemini } = exportsServico;
const simples = (valor) => JSON.parse(JSON.stringify(valor));

function erroApi(status, detalhes = [], googleStatus = 'RESOURCE_EXHAUSTED') {
  return Object.assign(new Error(JSON.stringify({
    error: { code: status, status: googleStatus, message: 'Mensagem privada do provedor', details: detalhes },
  })), { name: 'ApiError', status });
}

const quota = (quotaId) => ({
  '@type': 'type.googleapis.com/google.rpc.QuotaFailure',
  violations: [{ quotaId, quotaDimensions: { model: 'modelo-de-teste' }, quotaValue: '20' }],
});
const retry = (retryDelay) => ({ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay });

test('reconhece cota diária no formato real do Gemini e desembrulha a causa', () => {
  const cause = erroApi(429, [quota('GenerateRequestsPerDayPerProjectPerModel-FreeTier'), retry('36.033838907s')]);
  const resultado = diagnosticarErroGemini({ name: 'FalhaServicoGemini', etapa: 'nutricao', status: 429, cause });
  assert.equal(resultado.codigo, 'IA_COTA_DIARIA');
  assert.equal(resultado.statusHttp, 503);
  assert.equal(resultado.statusOrigem, 429);
  assert.equal(resultado.cotaDiaria, true);
  assert.equal(resultado.esperaSegundos, 37);
  assert.equal(resultado.motivo, 'RESOURCE_EXHAUSTED');
  assert.match(resultado.mensagem, /diário.*renovação/);
});

test('cota diária não inventa horário de renovação sem RetryInfo', () => {
  const resultado = diagnosticarErroGemini(erroApi(429, [quota('GenerateTokensPerDayPerProjectPerModel')]));
  assert.equal(resultado.codigo, 'IA_COTA_DIARIA');
  assert.equal(resultado.esperaSegundos, undefined);
});

test('limite por minuto usa RetryInfo e padrão de 60 segundos no SDK legado', () => {
  const resultado = diagnosticarErroGemini(erroApi(429, [quota('GenerateRequestsPerMinutePerProjectPerModel'), retry('7s')]));
  assert.equal(resultado.codigo, 'IA_LIMITE_TEMPORARIO');
  assert.equal(resultado.cotaDiaria, false);
  assert.equal(resultado.esperaSegundos, 7);
  assert.equal(diagnosticarErroGemini(Object.assign(new Error('Too Many Requests'), { status: 429 })).esperaSegundos, 60);
  assert.equal(diagnosticarErroGemini(new Error('Too Many Requests')).codigo, 'IA_LIMITE_TEMPORARIO');
  assert.equal(diagnosticarErroGemini(new Error('Retryable HTTP Error: Too Many Requests')).codigo, 'IA_LIMITE_TEMPORARIO');
});

test('RetryInfo aceita Duration e limita atrasos sem propagar valores inválidos', () => {
  for (const [valor, esperado] of [['999999s', 86400], ['0.2s', 1], [{ seconds: '4', nanos: 1 }, 5], ['-5s', 60], ['texto privado', 60], [{ seconds: '1', nanos: -1 }, 60]]) {
    assert.equal(diagnosticarErroGemini(erroApi(429, [retry(valor)])).esperaSegundos, esperado);
  }
});

test('classifica status HTTP do provedor sem transformar acesso do servidor em 401 do usuário', () => {
  for (const [status, codigo, statusPublico] of [
    [401, 'IA_CONFIGURACAO', 503], [403, 'IA_CONFIGURACAO', 503],
    [404, 'IA_MODELO_INDISPONIVEL', 503], [400, 'IA_REQUISICAO_INVALIDA', 502],
    [500, 'IA_INDISPONIVEL', 503], [502, 'IA_INDISPONIVEL', 503],
    [503, 'IA_INDISPONIVEL', 503], [504, 'IA_TEMPO_ESGOTADO', 503],
  ]) {
    const resultado = diagnosticarErroGemini(erroApi(status, [], 'INTERNAL'));
    assert.equal(resultado.codigo, codigo);
    assert.equal(resultado.statusHttp, statusPublico);
    assert.equal(resultado.statusOrigem, status);
    assert.equal(resultado.cotaDiaria, false);
  }
});

test('extrai status do JSON quando o erro não possui status direto', () => {
  const resultado = diagnosticarErroGemini(new Error(JSON.stringify({ error: { code: 403, status: 'PERMISSION_DENIED' } })));
  assert.equal(resultado.codigo, 'IA_CONFIGURACAO');
  assert.equal(resultado.statusOrigem, 403);
});

test('identifica timeout e causas de rede mesmo dentro de wrappers', () => {
  for (const erro of [{ name: 'TimeoutError' }, { cause: { cause: { code: 'ETIMEDOUT' } } }]) {
    assert.equal(diagnosticarErroGemini(erro).codigo, 'IA_TEMPO_ESGOTADO');
  }
  for (const code of ['ENOTFOUND', 'EAI_AGAIN', 'ECONNRESET', 'ECONNREFUSED']) {
    assert.equal(diagnosticarErroGemini({ cause: { cause: { code } } }).codigo, 'IA_CONEXAO');
  }
  assert.equal(diagnosticarErroGemini(new TypeError('fetch failed')).codigo, 'IA_CONEXAO');
});

test('motivo aceita somente enums estruturados de status ou ErrorInfo', () => {
  const erro = erroApi(403, [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason: 'API_KEY_INVALID' }], 'PERMISSION_DENIED');
  assert.equal(diagnosticarErroGemini(erro).motivo, 'API_KEY_INVALID');
  for (const motivo of ['SQL SELECT segredo', 'PRIVATE\nVALUE', 'private-key', 'A'.repeat(65)]) {
    const resultado = diagnosticarErroGemini(erroApi(403, [{ '@type': 'type.googleapis.com/google.rpc.ErrorInfo', reason: motivo }], motivo));
    assert.equal(resultado.motivo, undefined);
  }
});

test('nenhum detalhe bruto, chave, imagem, SQL ou prompt é exposto', () => {
  const segredo = 'SEGREDO_PRIVADO_NAO_PUBLICAR';
  const erro = Object.assign(new Error(JSON.stringify({ error: {
    code: 400, status: 'INVALID_ARGUMENT', message: segredo,
    details: [{ '@type': 'tipo-desconhecido', reason: segredo, metadata: { api_key: segredo, sql: segredo, image: segredo, prompt: segredo } }],
  } })), { status: 400 });
  const resultado = diagnosticarErroGemini(erro);
  assert.doesNotMatch(JSON.stringify(resultado), new RegExp(segredo));
  assert.equal(resultado.motivo, 'INVALID_ARGUMENT');
  assert.doesNotMatch(resultado.mensagem, /schema/i);
});

test('fallback é seguro para erro arbitrário, JSON malformado e cadeia circular', () => {
  const circular = { message: 'detalhe privado' };
  circular.cause = circular;
  for (const erro of [undefined, null, 42, 'detalhe privado', new Error('{JSON inválido'), circular]) {
    const resultado = simples(diagnosticarErroGemini(erro));
    assert.equal(resultado.codigo, 'IA_FALHA');
    assert.equal(resultado.statusHttp, 502);
    assert.equal(resultado.cotaDiaria, false);
    assert.doesNotMatch(JSON.stringify(resultado), /detalhe privado|JSON inválido/);
  }
});
