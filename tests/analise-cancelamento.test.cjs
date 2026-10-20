const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

// Exercise the actual service without React Native storage or an external API.
function carregarServico(fetch) {
  const arquivo = path.join(__dirname, '../services/refeicoes.js');
  const codigo = ts.transpileModule(fs.readFileSync(arquivo, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(codigo, {
    exports, fetch, FormData,
    require(nome) {
      if (nome === './api') return { URL_API: 'https://example.invalid' };
      if (nome === './autenticacao') return { obterTokenSalvo: async () => 'test-only' };
      throw new Error(`Unexpected module: ${nome}`);
    },
  }, { filename: arquivo });
  return exports;
}

function aguardarCancelamento(signal) {
  return new Promise((_, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
}

test('cancelar a leitura da imagem impede o envio para a API', async () => {
  const controller = new AbortController();
  let iniciou;
  const inicio = new Promise((resolve) => { iniciou = resolve; });
  let chamadas = 0;
  const servico = carregarServico(async (_, { signal }) => {
    chamadas++;
    assert.equal(signal, controller.signal);
    iniciou();
    return aguardarCancelamento(signal);
  });
  const analise = servico.analisarRefeicao('blob:foto', 'Almoço', { signal: controller.signal });
  await inicio;
  controller.abort();
  await assert.rejects(analise, { name: 'AbortError' });
  assert.equal(chamadas, 1);
});

test('cancelamento também alcança a requisição de análise', async () => {
  const controller = new AbortController();
  let enviou;
  const envio = new Promise((resolve) => { enviou = resolve; });
  const servico = carregarServico(async (url, opcoes) => {
    assert.equal(opcoes.signal, controller.signal);
    if (url === 'blob:foto') return new Response('foto');
    assert.equal(opcoes.body.get('nomeRefeicao'), 'Almoço');
    enviou();
    return aguardarCancelamento(opcoes.signal);
  });
  const analise = servico.analisarRefeicao('blob:foto', 'Almoço', { signal: controller.signal });
  await envio;
  controller.abort();
  await assert.rejects(analise, { name: 'AbortError' });
});

test('chamadas existentes sem signal continuam funcionando', async () => {
  const servico = carregarServico(async (url) => url === 'blob:foto'
    ? new Response('foto')
    : new Response(JSON.stringify({ nomeRefeicao: 'Almoço', total_calorias: 100 })));
  const resultado = await servico.analisarRefeicao('blob:foto', 'Almoço');
  assert.equal(resultado.nomeRefeicao, 'Almoço');
  assert.equal(resultado.total_calorias, 100);
});
