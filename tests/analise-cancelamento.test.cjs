const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL, fileURLToPath } = require('node:url');
const vm = require('node:vm');
const ts = require('typescript');
const babel = require('@babel/core');

const raizExpo = process.env.EXPO_TEST_SOURCE_ROOT || path.dirname(require.resolve('expo/package.json'));
const raizArquivos = path.dirname(require.resolve('expo-file-system/package.json'));
const temporario = fs.mkdtempSync(path.join(os.tmpdir(), 'nutritrack-upload-'));
after(() => fs.rmSync(temporario, { recursive: true, force: true }));
const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==', 'base64');
const arquivoFoto = path.join(temporario, 'refeicao-processada.jpg');
fs.writeFileSync(arquivoFoto, jpeg);
const uriFoto = pathToFileURL(arquivoFoto).href;

function carregarTS(arquivo, resolver = require, extras = {}) {
  const codigo = ts.transpileModule(fs.readFileSync(arquivo, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const exports = {};
  vm.runInNewContext(codigo, {
    exports, require: resolver, Blob, URL, FormData, Response, TextEncoder, TextDecoder,
    Uint8Array, ArrayBuffer, ReadableStream, WritableStream, console, ...extras,
  }, { filename: arquivo });
  return exports;
}

// Execute the actual RN class AND Expo's SDK57 patch/encoder. Checking RN getParts()
// alone accepts URI descriptors that the real Expo fetch rejects before any request.
function carregarFormDataExpo() {
  const arquivo = require.resolve('react-native/Libraries/Network/FormData');
  const codigo = babel.transformSync(fs.readFileSync(arquivo, 'utf8'), {
    filename: arquivo, babelrc: false, configFile: false,
    plugins: ['@babel/plugin-transform-flow-strip-types', '@babel/plugin-transform-modules-commonjs'],
  }).code;
  const exports = {};
  vm.runInNewContext(codigo, { exports }, { filename: arquivo });
  return carregarTS(path.join(raizExpo, 'src/winter/FormData.ts')).installFormDataPatch(exports.default);
}
const FormDataExpo = carregarFormDataExpo();
const blobUtils = carregarTS(path.join(raizExpo, 'src/utils/blobUtils.ts'));
const { convertFormDataAsync } = carregarTS(path.join(raizExpo, 'src/winter/fetch/convertFormData.ts'), (nome) => {
  if (nome === '../../utils/blobUtils') return blobUtils;
  throw new Error(`Unexpected encoder module: ${nome}`);
});

// Keep the installed expo-file-system File JS class and its path utilities. Only
// the native filesystem boundary is replaced by Node IO; no Android/iOS bridge is
// available in Node. Thus File identity/getters and SDK serialization remain real.
function carregarFileExpo() {
  const cache = new Map();
  const carregarUtil = (arquivo) => {
    if (cache.has(arquivo)) return cache.get(arquivo);
    const modulo = carregarTS(arquivo, (nome) => carregarUtil(path.resolve(path.dirname(arquivo), nome + '.ts')));
    cache.set(arquivo, modulo);
    return modulo;
  };
  const { PathUtilities } = carregarUtil(path.join(raizArquivos, 'src/pathUtilities/index.ts'));
  class ArquivoNativo {
    constructor(uri) { this.uri = uri; }
    validatePath() { assert.equal(new URL(this.uri).protocol, 'file:'); }
    get type() { return fs.existsSync(fileURLToPath(this.uri)) ? 'image/jpeg' : ''; }
    async bytes() { return new Uint8Array(await fs.promises.readFile(fileURLToPath(this.uri))); }
  }
  const arquivo = path.join(raizArquivos, 'src/File.ts');
  return carregarTS(arquivo, (nome) => {
    if (nome === './ExpoFileSystem') return { FileSystemFile: ArquivoNativo };
    if (nome === './Paths') return { Paths: PathUtilities };
    if (nome === './File.types') return carregarTS(path.join(raizArquivos, 'src/File.types.ts'));
    if (['expo-modules-core', './Directory', './NetworkTasks', './internal/FileSystemWatcher', './internal/streams'].includes(nome)) return {};
    throw new Error(`Unexpected File module: ${nome}`);
  }).File;
}
const FileExpo = carregarFileExpo();

function carregarServico(fetch, {
  plataforma = 'web', obterToken = async () => 'test-only',
  fetchNativo = fetch, File = FileExpo, api = 'https://example.invalid',
} = {}) {
  return carregarTS(path.join(__dirname, '../services/refeicoes.js'), (nome) => {
    if (nome === './api') return { URL_API: api };
    if (nome === './autenticacao') return { obterTokenSalvo: obterToken };
    if (nome === 'react-native') return { Platform: { OS: plataforma } };
    if (nome === 'expo-file-system') return { File };
    if (nome === 'expo/fetch') return { fetch: fetchNativo };
    throw new Error(`Unexpected service module: ${nome}`);
  }, { fetch, FormData: plataforma === 'web' ? FormData : FormDataExpo });
}

function aguardarCancelamento(signal) {
  return new Promise((_, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
}

test('SDK57: descriptor URI antigo reproduz exatamente o erro do APK', async () => {
  const body = new FormDataExpo();
  body.append('imagem', { uri: uriFoto, name: 'refeicao.jpg', type: 'image/jpeg' });
  body.append('nomeRefeicao', 'Café da manhã');
  await assert.rejects(convertFormDataAsync(body), { message: 'Unsupported FormDataPart implementation' });
});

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

test('chamadas web sem signal continuam enviando Blob com nome e MIME', async () => {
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
  test(`${plataforma}: File real gera multipart aceito pelo encoder Expo com foto, MIME e autorização`, async () => {
    let chamadas = 0;
    const controller = new AbortController();
    const servico = carregarServico(async () => assert.fail('upload nativo deve usar expo/fetch'), {
      plataforma,
      fetchNativo: async (url, opcoes) => {
        chamadas++;
        assert.equal(url, 'https://example.invalid/refeicoes/analisar');
        assert.equal(opcoes.signal, controller.signal);
        assert.equal(opcoes.headers.Authorization, 'Bearer test-only');
        assert.equal(opcoes.headers['Content-Type'], undefined);
        assert.ok(opcoes.body.get('imagem') instanceof FileExpo);
        const { body } = await convertFormDataAsync(opcoes.body, '---teste');
        const texto = new TextDecoder().decode(body);
        assert.match(texto, /name="imagem"; filename="refeicao-processada.jpg"/);
        assert.match(texto, /content-type: image\/jpeg/);
        assert.ok(Buffer.from(body).includes(jpeg));
        assert.ok(texto.includes('Café da manhã'));
        return new Response(JSON.stringify({ total_calorias: 100 }));
      },
    });
    const resultado = await servico.analisarRefeicao(uriFoto, 'Café da manhã', { signal: controller.signal });
    assert.equal(resultado.total_calorias, 100);
    assert.equal(chamadas, 1, 'arquivo nativo não precisa ser lido por fetch');
  });

  test(`${plataforma}: cancelamento alcança o upload nativo`, async () => {
    const controller = new AbortController();
    let enviou;
    const envio = new Promise((resolve) => { enviou = resolve; });
    const servico = carregarServico(async () => assert.fail('transporte global não deve ser usado'), {
      plataforma,
      fetchNativo: async (_, opcoes) => {
        assert.equal(opcoes.signal, controller.signal);
        await convertFormDataAsync(opcoes.body);
        enviou();
        return aguardarCancelamento(opcoes.signal);
      },
    });
    const analise = servico.analisarRefeicao(uriFoto, 'Almoço', { signal: controller.signal });
    await envio;
    controller.abort();
    await assert.rejects(analise, { name: 'AbortError' });
  });

  test(`${plataforma}: falha de leitura interrompe o upload antes do transporte HTTP`, async () => {
    let enviado = false;
    const servico = carregarServico(async () => assert.fail('transporte global não deve ser usado'), {
      plataforma,
      fetchNativo: async (_, opcoes) => {
        await convertFormDataAsync(opcoes.body);
        enviado = true;
        return new Response('{}');
      },
    });
    const inexistente = pathToFileURL(path.join(temporario, 'inexistente.jpg')).href;
    await assert.rejects(servico.analisarRefeicao(inexistente, 'Almoço'), /ENOENT/);
    assert.equal(enviado, false);
  });

  test(`${plataforma}: erro da API continua sendo informado ao usuário`, async () => {
    const servico = carregarServico(async () => assert.fail('transporte global não deve ser usado'), {
      plataforma,
      fetchNativo: async (_, opcoes) => {
        await convertFormDataAsync(opcoes.body);
        return new Response(JSON.stringify({ erros: { default: 'Limite temporário da análise.' } }), { status: 503 });
      },
    });
    await assert.rejects(servico.analisarRefeicao(uriFoto, 'Almoço'), /Limite temporário da análise\./);
  });
}

for (const plataforma of ['web', 'android', 'ios']) {
  test(`${plataforma}: sinal já cancelado não inicia requisições`, async () => {
    const controller = new AbortController();
    controller.abort();
    const servico = carregarServico(async () => assert.fail('não pode acessar a rede'), { plataforma });
    await assert.rejects(servico.analisarRefeicao(uriFoto, 'Almoço', { signal: controller.signal }), { name: 'AbortError' });
  });

  test(`${plataforma}: cancelar enquanto lê o token impede o envio`, async () => {
    const controller = new AbortController();
    const servico = carregarServico(async () => assert.fail('não pode acessar a rede'), {
      plataforma,
      obterToken: async () => { controller.abort(); return 'test-only'; },
    });
    await assert.rejects(servico.analisarRefeicao(uriFoto, 'Almoço', { signal: controller.signal }), { name: 'AbortError' });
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

test('Android: multipart nativo atravessa HTTP e é recebido pelo middleware real de upload', { timeout: 15000 }, async () => {
  const express = require('express');
  const { uploadImagem } = require('../build/server/shared/middlewares/uploadImagem');
  const app = express();
  let recebido = false;
  app.post('/refeicoes/analisar', uploadImagem, (req, res) => {
    assert.equal(req.headers.authorization, 'Bearer test-only');
    assert.equal(req.body.nomeRefeicao, 'Café da manhã');
    assert.equal(req.file.originalname, 'refeicao-processada.jpg');
    assert.equal(req.file.mimetype, 'image/jpeg');
    assert.deepEqual(req.file.buffer, jpeg);
    recebido = true;
    res.json({ total_calorias: 100 });
  });
  const listener = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  try {
    const api = `http://127.0.0.1:${listener.address().port}`;
    const servico = carregarServico(async () => assert.fail('transporte global não deve ser usado'), {
      plataforma: 'android', api,
      fetchNativo: async (url, opcoes) => {
        const { body, boundary } = await convertFormDataAsync(opcoes.body);
        return fetch(url, { ...opcoes, headers: { ...opcoes.headers, 'Content-Type': `multipart/form-data; boundary=${boundary}` }, body });
      },
    });
    assert.equal((await servico.analisarRefeicao(uriFoto, 'Café da manhã')).total_calorias, 100);
    assert.equal(recebido, true);
  } finally {
    await new Promise((resolve, reject) => listener.close((erro) => erro ? reject(erro) : resolve()));
  }
});
