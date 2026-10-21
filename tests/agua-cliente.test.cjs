const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function carregarServico(fetch, token = 'token-de-teste') {
  const filename = path.join(__dirname, '../services/agua.js');
  const codigo = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(codigo, {
    exports, fetch,
    require(nome) {
      if (nome === './api') return { URL_API: 'https://example.invalid' };
      if (nome === './autenticacao') return { obterTokenSalvo: async () => token };
      if (nome === '../utils/hidratacao') return { dataLocalAgua: () => '2026-10-21' };
      throw new Error(`Módulo inesperado: ${nome}`);
    },
  }, { filename });
  return exports;
}

test('água converte litros para ml inteiros sem arredondar digitação inválida', async () => {
  const { litrosParaMl, formatarLitros } = await import('../utils/hidratacao.js');
  for (const [entrada, esperado] of [['0,25', 250], ['0.5', 500], ['.5', 500], ['2,625', 2625], ['0,001', 1], ['10', 10000]]) {
    assert.equal(litrosParaMl(entrada), esperado, entrada);
  }
  for (const entrada of ['', ' ', '0', '-1', '1e3', '0,0001', '1,2.3', 'Infinity']) {
    assert.equal(litrosParaMl(entrada), null, entrada);
  }
  assert.equal(formatarLitros(2625), '2,625');
  assert.equal(formatarLitros(500), '0,5');
});

test('dia da água usa calendário local, inclusive ao virar dia UTC', async () => {
  const { dataLocalAgua } = await import('../utils/hidratacao.js');
  const anterior = process.env.TZ;
  process.env.TZ = 'America/Sao_Paulo';
  try {
    assert.equal(dataLocalAgua(new Date('2026-10-22T02:59:59Z')), '2026-10-21');
    assert.equal(dataLocalAgua(new Date('2026-10-22T03:00:00Z')), '2026-10-22');
  } finally {
    if (anterior === undefined) delete process.env.TZ;
    else process.env.TZ = anterior;
  }
});

test('consulta água do dia autenticada e encaminha cancelamento', async () => {
  const controller = new AbortController();
  const dados = { data: '2026-10-21', total_ml: 750, meta_agua_ml: 2450, registros: [] };
  const servico = carregarServico(async (url, opcoes) => {
    assert.equal(url, 'https://example.invalid/agua?data=2026-10-21');
    assert.equal(opcoes.headers.Authorization, 'Bearer token-de-teste');
    assert.equal(opcoes.signal, controller.signal);
    return new Response(JSON.stringify(dados));
  });
  assert.deepEqual(await servico.buscarAgua(undefined, { signal: controller.signal }), dados);
});

test('registro por garrafa e manual enviam ml e o dia, sem misturar litros com ml', async () => {
  const chamados = [];
  const servico = carregarServico(async (url, opcoes) => {
    chamados.push(JSON.parse(opcoes.body));
    assert.equal(url, 'https://example.invalid/agua');
    assert.equal(opcoes.method, 'POST');
    return new Response(JSON.stringify({ id: chamados.length }), { status: 201 });
  });
  await servico.registrarAgua(500, 'garrafa');
  await servico.registrarAgua(250, 'manual', '2026-10-20');
  assert.deepEqual(chamados, [
    { quantidade_ml: 500, origem: 'garrafa', data: '2026-10-21' },
    { quantidade_ml: 250, origem: 'manual', data: '2026-10-20' },
  ]);
});

test('remoção aceita resposta 204 sem tentar interpretar JSON vazio', async () => {
  const servico = carregarServico(async (url, opcoes) => {
    assert.equal(url, 'https://example.invalid/agua/42');
    assert.equal(opcoes.method, 'DELETE');
    return new Response(null, { status: 204 });
  });
  assert.equal(await servico.removerRegistroAgua(42), null);
});

test('falhas de API ou autenticação não são apresentadas como registro salvo', async () => {
  const falha = carregarServico(async () => new Response(JSON.stringify({ erros: { default: 'Serviço de água indisponível.' } }), { status: 503 }));
  await assert.rejects(falha.registrarAgua(500, 'garrafa'), /indisponível/);
  const semSessao = carregarServico(() => assert.fail('Sem sessão não deve fazer requisição'), null);
  await assert.rejects(semSessao.buscarAgua(), /Entre na sua conta/);
  const html = carregarServico(async () => new Response('<html>Erro</html>', { status: 502 }));
  await assert.rejects(html.buscarAgua(), /Tente novamente/);
});
