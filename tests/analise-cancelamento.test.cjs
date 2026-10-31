const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const babel = require('@babel/core');

// Run the installed React Native serializer, removing only Flow/module syntax.
// Node's browser-compatible FormData cannot detect a missing native file URI.
function carregarFormDataNativo() {
  const arquivo = require.resolve('react-native/Libraries/Network/FormData');
  const codigo = babel.transformSync(fs.readFileSync(arquivo, 'utf8'), {
    filename: arquivo,
    babelrc: false,
    configFile: false,
    plugins: ['@babel/plugin-transform-flow-strip-types', '@babel/plugin-transform-modules-commonjs'],
  }).code;
  const exports = {};
  vm.runInNewContext(codigo, { exports }, { filename: arquivo });
  return exports.default;
}

const FormDataNativo = carregarFormDataNativo();

// Exercise the actual service without React Native storage or an external API.
function carregarServico(fetch, { plataforma = 'web', obterToken = async () => 'test-only' } = {}) {
  const arquivo = path.join(__dirname, '../services/refeicoes.js');
  const codigo = ts.transpileModule(fs.readFileSync(arquivo, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  vm.runInNewContext(codigo, {
    exports, fetch, FormData: plataforma === 'web' ? FormData : FormDataNativo,
    require(nome) {
      if (nome === './api') return { URL_API: 'https://example.invalid' };
      if (nome === './autenticacao') return { obterTokenSalvo: obterToken };
      if (nome === 'react-native') return { Platform: { OS: plataforma } };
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
  const servico = carregarServico(async (url, opcoes) => {
    if (url === 'blob:foto') return new Response('foto', { headers: { 'Content-Type': 'image/jpeg' } });
    const imagem = opcoes.body.get('imagem');
    assert.equal(imagem.name, 'refeicao.jpg');
    assert.equal(imagem.type, 'image/jpeg');
    assert.equal(await imagem.text(), 'foto');
    return new Response(JSON.stringify({ nomeRefeicao: 'Almoço', total_calorias: 100 }));
  });
  const resultado = await servico.analisarRefeicao('blob:foto', 'Almoço');
  assert.equal(resultado.nomeRefeicao, 'Almoço');
  assert.equal(resultado.total_calorias, 100);
});

for (const plataforma of ['android', 'ios']) {
  test(`${plataforma}: serializa a URI da foto com o FormData real do React Native`, async () => {
    let chamadas = 0;
    const uri = 'file:///app/cache/refeicao-processada.jpg';
    const controller = new AbortController();
    const servico = carregarServico(async (url, opcoes) => {
      chamadas++;
      assert.equal(url, 'https://example.invalid/refeicoes/analisar');
      assert.equal(opcoes.signal, controller.signal);
      assert.equal(opcoes.headers.Authorization, 'Bearer test-only');
      assert.equal(opcoes.headers['Content-Type'], undefined);
      const partes = opcoes.body.getParts();
      assert.equal(partes.length, 2);
      assert.equal(partes[0].fieldName, 'imagem');
      assert.equal(partes[0].uri, uri);
      assert.equal(partes[0].name, 'refeicao.jpg');
      assert.equal(partes[0].type, 'image/jpeg');
      assert.equal(partes[0].headers['content-disposition'], 'form-data; name="imagem"; filename="refeicao.jpg"');
      assert.equal(partes[0].headers['content-type'], 'image/jpeg');
      assert.equal(partes[1].fieldName, 'nomeRefeicao');
      assert.equal(partes[1].string, 'Almoço');
      return new Response(JSON.stringify({ total_calorias: 100 }));
    }, { plataforma });
    const resultado = await servico.analisarRefeicao(uri, 'Almoço', { signal: controller.signal });
    assert.equal(resultado.total_calorias, 100);
    assert.equal(chamadas, 1, 'não deve ler file:// por fetch antes do upload nativo');
  });

  test(`${plataforma}: cancelamento alcança o upload nativo`, async () => {
    const controller = new AbortController();
    let enviou;
    const envio = new Promise((resolve) => { enviou = resolve; });
    const servico = carregarServico(async (url, opcoes) => {
      assert.equal(url, 'https://example.invalid/refeicoes/analisar');
      assert.equal(opcoes.signal, controller.signal);
      assert.ok(opcoes.body.getParts()[0].uri);
      enviou();
      return aguardarCancelamento(opcoes.signal);
    }, { plataforma });
    const analise = servico.analisarRefeicao('file:///foto.jpg', 'Almoço', { signal: controller.signal });
    await envio;
    controller.abort();
    await assert.rejects(analise, { name: 'AbortError' });
  });
}

for (const plataforma of ['web', 'android', 'ios']) {
  test(`${plataforma}: sinal já cancelado não inicia requisições`, async () => {
    const controller = new AbortController();
    controller.abort();
    const servico = carregarServico(async () => assert.fail('não pode acessar a rede'), { plataforma });
    await assert.rejects(servico.analisarRefeicao('file:///foto.jpg', 'Almoço', { signal: controller.signal }), { name: 'AbortError' });
  });

  test(`${plataforma}: cancelar enquanto lê o token impede o envio`, async () => {
    const controller = new AbortController();
    const servico = carregarServico(async () => assert.fail('não pode acessar a rede'), {
      plataforma,
      obterToken: async () => { controller.abort(); return 'test-only'; },
    });
    await assert.rejects(servico.analisarRefeicao('file:///foto.jpg', 'Almoço', { signal: controller.signal }), { name: 'AbortError' });
  });
}

test('web: cancelar durante a conversão em Blob impede o envio', async () => {
  const controller = new AbortController();
  let chamadas = 0;
  const servico = carregarServico(async (url) => {
    chamadas++;
    assert.equal(url, 'blob:foto');
    return { blob: async () => { controller.abort(); return new Blob(['foto']); } };
  });
  await assert.rejects(servico.analisarRefeicao('blob:foto', 'Almoço', { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(chamadas, 1);
});
