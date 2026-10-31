const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.GEMINI_API_KEY = 'isolated-test-no-network';
const gemini = require('../build/server/shared/services/geminiServices');
const notificacoes = require('../build/server/shared/services/notificationService');
const { server } = require('../build/server/Server');
const { JWTservice } = require('../build/server/shared/services/JWTservices');
const { SessaoService } = require('../build/server/shared/services/sessaoService');
const { RefeicoesProvider } = require('../build/server/database/providers/refeicoes/Index');
const { UsuariosProvider } = require('../build/server/database/providers/usuarios');
const knex = require('../build/server/database/config/knex').default;
const imagemTeste = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

const analiseValida = {
  alimentos: [{
    nome: 'Arroz branco', quantidade_estimada: '100 g', calorias: 130,
    proteina_g: 2.5, carboidrato_g: 28, gordura_g: 0.2,
  }],
  total_calorias: 130, total_proteina_g: 2.5,
  total_carboidrato_g: 28, total_gordura_g: 0.2,
  avisos: ['Há alimentos não identificados na foto. Eles não foram incluídos nos valores desta refeição.'],
};

test('análise de fotografia pela API autenticada', async (t) => {
  t.mock.method(SessaoService, 'validar', async () => true);
  const listener = server.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  const url = `http://127.0.0.1:${listener.address().port}/refeicoes/analisar`;
  const token = JWTservice.sign({ uid: 42 });
  t.mock.method(gemini, 'analisarImagemRefeicao', async () => {
    throw new Error('A análise deve ser simulada pelo teste.');
  });
  t.mock.method(RefeicoesProvider, 'createRefeicao', async () => {
    throw new Error('A persistência deve ser simulada pelo teste.');
  });
  t.mock.method(RefeicoesProvider, 'somarCaloriasDoDia', async () => 0);
  t.mock.method(UsuariosProvider, 'buscarPerfil', async () => ({ meta_calorica: 2000 }));
  t.mock.method(notificacoes, 'enviarNotificacao', async () => undefined);

  const enviar = ({ nome = 'Almoço', imagem = true, autenticado = true, signal } = {}) => {
    const body = new FormData();
    if (imagem) body.append('imagem', new Blob([imagemTeste], { type: 'image/png' }), 'refeicao.png');
    body.append('nomeRefeicao', nome);
    return fetch(url, {
      method: 'POST', body, signal,
      headers: autenticado ? { Authorization: `Bearer ${token}` } : {},
    });
  };

  try {
    await t.test('exige autenticação, imagem e nome antes da análise', async (ctx) => {
      const analisar = ctx.mock.method(gemini, 'analisarImagemRefeicao');
      assert.equal((await enviar({ autenticado: false })).status, 401);
      assert.equal((await enviar({ imagem: false })).status, 400);
      assert.equal((await enviar({ nome: '   ' })).status, 400);
      assert.equal((await enviar({ nome: 'x'.repeat(256) })).status, 400);
      assert.equal(analisar.mock.callCount(), 0);
    });

    for (const [codigo, status] of [
      ['IMAGEM_INCONCLUSIVA', 422],
      ['ESTIMATIVA_INDISPONIVEL', 422],
      ['RESPOSTA_IA_INVALIDA', 502],
    ]) {
      await t.test(`${codigo} não consulta totais nem grava uma refeição`, async (ctx) => {
        ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => {
          throw new gemini.ErroAnaliseRefeicao(codigo, 'Mensagem de teste para o usuário.');
        });
        const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
        const totais = ctx.mock.method(RefeicoesProvider, 'somarCaloriasDoDia');
        const avisar = ctx.mock.method(notificacoes, 'enviarNotificacao');
        const resposta = await enviar();
        assert.equal(resposta.status, status);
        assert.equal((await resposta.json()).erros.default, 'Mensagem de teste para o usuário.');
        assert.equal(salvar.mock.callCount(), 0);
        assert.equal(totais.mock.callCount(), 0);
        assert.equal(avisar.mock.callCount(), 0);
      });
    }

    await t.test('salva somente os itens validados e devolve os avisos', async (ctx) => {
      const analisar = ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => analiseValida);
      let recebido;
      ctx.mock.method(RefeicoesProvider, 'createRefeicao', async (dados) => {
        recebido = dados;
        return { id: 7, ...dados, itensNewRefeicao: dados.itens };
      });
      const resposta = await enviar({ nome: '  Almoço  ' });
      const dados = await resposta.json();
      assert.equal(resposta.status, 200);
      assert.equal(recebido.id_usuario, 42);
      assert.equal(recebido.nomeRefeicao, 'Almoço');
      assert.deepEqual(recebido.itens, [{
        nome: 'Arroz branco', quantidade_estimada: '100 g', calorias: 130,
        proteinas: 2.5, carboidratos: 28, gorduras: 0.2,
      }]);
      assert.equal(recebido.total_calorias, 130);
      assert.deepEqual(dados.avisos, analiseValida.avisos);
      assert.equal(dados.itensNewRefeicao.length, 1);
      assert.equal(analisar.mock.calls[0].arguments[0], imagemTeste.toString('base64'));
      assert.equal(analisar.mock.calls[0].arguments[1], 'image/png');
      assert.equal(analisar.mock.calls[0].arguments[2].signal.aborted, false);
    });

    await t.test('falha de gravação não devolve sucesso nem envia notificação', async (ctx) => {
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => analiseValida);
      ctx.mock.method(RefeicoesProvider, 'createRefeicao', async () => new Error('Erro ao salvar refeição'));
      const avisar = ctx.mock.method(notificacoes, 'enviarNotificacao');
      assert.equal((await enviar()).status, 500);
      assert.equal(avisar.mock.callCount(), 0);
    });

    await t.test('falha de notificação após a gravação mantém o sucesso', async (ctx) => {
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => analiseValida);
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao', async (dados) => ({ id: 8, ...dados }));
      ctx.mock.method(notificacoes, 'enviarNotificacao', async () => { throw new Error('Sem push'); });
      const resposta = await enviar();
      assert.equal(resposta.status, 200);
      assert.equal((await resposta.json()).id, 8);
      assert.equal(salvar.mock.callCount(), 1);
    });

    await t.test('limite temporário do Gemini não expõe detalhes nem grava dados', async (ctx) => {
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => {
        throw Object.assign(new Error('INTERNAL API DETAIL'), { status: 429 });
      });
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
      const resposta = await enviar();
      assert.equal(resposta.status, 503);
      const dados = await resposta.json();
      assert.equal(dados.erros.codigo, 'IA_LIMITE_TEMPORARIO');
      assert.equal(resposta.headers.get('retry-after'), '60');
      assert.doesNotMatch(JSON.stringify(dados), /INTERNAL API DETAIL/);
      assert.equal(salvar.mock.callCount(), 0);
    });

    for (const [statusOrigem, codigo, statusResposta] of [
      [400, 'IA_REQUISICAO_INVALIDA', 502],
      [401, 'IA_CONFIGURACAO', 503],
      [403, 'IA_CONFIGURACAO', 503],
      [404, 'IA_MODELO_INDISPONIVEL', 503],
      [503, 'IA_INDISPONIVEL', 503],
      [504, 'IA_TEMPO_ESGOTADO', 503],
    ]) {
      await t.test(`falha Gemini ${statusOrigem} registra a etapa sem expor a causa bruta`, async (ctx) => {
        ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => {
          throw new gemini.FalhaServicoGemini('nutricao',
            Object.assign(new Error('SEGREDO_NAO_PODE_APARECER'), { status: statusOrigem }));
        });
        const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
        const log = ctx.mock.method(console, 'error', () => undefined);
        const resposta = await enviar();
        const dados = await resposta.json();
        assert.equal(resposta.status, statusResposta);
        assert.equal(dados.erros.codigo, codigo);
        assert.match(dados.erros.referencia, /^[a-f0-9]{8}$/);
        assert.equal(salvar.mock.callCount(), 0);
        const registro = JSON.parse(log.mock.calls[0].arguments[1]);
        assert.equal(registro.etapa, 'nutricao');
        assert.equal(registro.statusOrigem, statusOrigem);
        assert.equal(registro.codigo, codigo);
        assert.equal(registro.referencia, dados.erros.referencia);
        assert.doesNotMatch(JSON.stringify([dados, registro]), /SEGREDO_NAO_PODE_APARECER/);
      });
    }

    await t.test('cota diária inclui espera informada pelo Google e não grava dados', async (ctx) => {
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => {
        const causa = Object.assign(new Error(JSON.stringify({ error: {
          code: 429, status: 'RESOURCE_EXHAUSTED',
          details: [
            { '@type': 'type.googleapis.com/google.rpc.QuotaFailure', violations: [
              { quotaId: 'GenerateRequestsPerDayPerProjectPerModel-FreeTier' },
            ] },
            { '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '55661s' },
          ],
        } })), { status: 429 });
        throw new gemini.FalhaServicoGemini('deteccao', causa);
      });
      ctx.mock.method(console, 'error', () => undefined);
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
      const resposta = await enviar();
      const dados = await resposta.json();
      assert.equal(resposta.status, 503);
      assert.equal(dados.erros.codigo, 'IA_COTA_DIARIA');
      assert.match(dados.erros.default, /diári/);
      assert.equal(resposta.headers.get('retry-after'), '55661');
      assert.equal(salvar.mock.callCount(), 0);
    });

    await t.test('falha ao ler totais do banco não é atribuída ao Gemini', async (ctx) => {
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async () => analiseValida);
      ctx.mock.method(RefeicoesProvider, 'somarCaloriasDoDia', async () => {
        throw new Error('SQL_E_CREDENCIAIS_NAO_PODEM_APARECER');
      });
      const log = ctx.mock.method(console, 'error', () => undefined);
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
      const resposta = await enviar();
      const dados = await resposta.json();
      assert.equal(resposta.status, 500);
      assert.equal(dados.erros.codigo, 'BANCO_LEITURA_FALHOU');
      assert.equal(salvar.mock.callCount(), 0);
      const registro = JSON.parse(log.mock.calls[0].arguments[1]);
      assert.equal(registro.etapa, 'leitura_totais');
      assert.doesNotMatch(JSON.stringify([dados, registro]), /SQL_E_CREDENCIAIS_NAO_PODEM_APARECER/);
    });

    await t.test('desconectar durante a análise aborta o sinal e impede a gravação', { timeout: 5000 }, async (ctx) => {
      let iniciou;
      const inicio = new Promise((resolve) => { iniciou = resolve; });
      let abortou;
      const cancelamento = new Promise((resolve) => { abortou = resolve; });
      let liberar;
      const continuar = new Promise((resolve) => { liberar = resolve; });
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async (_base64, _mime, { signal }) => {
        signal.addEventListener('abort', () => abortou(), { once: true });
        iniciou();
        await continuar;
        return analiseValida;
      });
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
      const controller = new AbortController();
      const requisicao = enviar({ signal: controller.signal });
      await inicio;
      controller.abort();
      await assert.rejects(requisicao, { name: 'AbortError' });
      await cancelamento;
      liberar();
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(salvar.mock.callCount(), 0);
    });

    await t.test('desconectar durante a consulta de totais impede a primeira escrita', { timeout: 5000 }, async (ctx) => {
      let abortou;
      const cancelamento = new Promise((resolve) => { abortou = resolve; });
      ctx.mock.method(gemini, 'analisarImagemRefeicao', async (_base64, _mime, { signal }) => {
        signal.addEventListener('abort', () => abortou(), { once: true });
        return analiseValida;
      });
      let iniciou;
      const inicio = new Promise((resolve) => { iniciou = resolve; });
      let liberar;
      const continuar = new Promise((resolve) => { liberar = resolve; });
      ctx.mock.method(RefeicoesProvider, 'somarCaloriasDoDia', async () => {
        iniciou(); await continuar; return 0;
      });
      const salvar = ctx.mock.method(RefeicoesProvider, 'createRefeicao');
      const controller = new AbortController();
      const requisicao = enviar({ signal: controller.signal });
      await inicio;
      controller.abort();
      await assert.rejects(requisicao, { name: 'AbortError' });
      await cancelamento;
      liberar();
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(salvar.mock.callCount(), 0);
    });
  } finally {
    await new Promise((resolve) => listener.close(resolve));
    await knex.destroy();
  }
});
