const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');

// Isolated test authentication, never a production credential.
process.env.JWT_SECRET = randomBytes(32).toString('hex');
const { server } = require('../build/server/Server');
const { JWTservice } = require('../build/server/shared/services/JWTservices');
const { SessaoService } = require('../build/server/shared/services/sessaoService');
const {
  RefeicoesProvider,
} = require('../build/server/database/providers/refeicoes/Index');
const knex = require('../build/server/database/config/knex').default;

const item = {
  nome: 'Arroz',
  quantidade_estimada: '100 g',
  calorias: 130,
  proteinas: 2.5,
  carboidratos: 28,
  gorduras: 0.2,
};

test('registro manual pela API autenticada', async (t) => {
  t.mock.method(SessaoService, 'validar', async () => true);
  const listener = server.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  const url = `http://127.0.0.1:${listener.address().port}/refeicoes`;
  const token = JWTservice.sign({ uid: 42 });
  const enviar = (body, autenticado = true) =>
    fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(autenticado ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  try {
    await t.test('exige autenticação antes de persistir', async () => {
      assert.equal(
        (await enviar({ nomeRefeicao: 'Almoço', itens: [item] }, false)).status,
        401,
      );
    });
    await t.test(
      'rejeita itens vazios, negativos, inválidos e campos extras',
      async () => {
        for (const body of [
          { nomeRefeicao: 'Almoço', itens: [] },
          { nomeRefeicao: 'Almoço', itens: [{ ...item, calorias: -1 }] },
          { nomeRefeicao: 'Almoço', itens: [{ ...item, calorias: '130' }] },
          { nomeRefeicao: 'Almoço', itens: [{ ...item, nome: '   ' }] },
          { nomeRefeicao: 'Almoço', itens: [item], id_usuario: 999 },
          { nomeRefeicao: 'Almoço', itens: [item], total_calorias: 1 },
          {
            nomeRefeicao: 'Almoço',
            itens: [
              { ...item, calorias: 999999 },
              { ...item, calorias: 2 },
            ],
          },
        ])
          assert.equal((await enviar(body)).status, 400);
      },
    );
    await t.test(
      'calcula os totais no servidor e usa o usuário do token',
      async (ctx) => {
        let recebido;
        ctx.mock.method(RefeicoesProvider, 'createRefeicao', async (dados) => {
          recebido = dados;
          return { id: 1, ...dados };
        });
        const resposta = await enviar({
          nomeRefeicao: 'Almoço',
          itens: [item, item],
        });
        assert.equal(resposta.status, 201);
        assert.equal(recebido.id_usuario, 42);
        assert.equal(recebido.total_calorias, 260);
        assert.equal(recebido.total_proteinas, 5);
        assert.equal(recebido.total_carboidratos, 56);
        assert.equal(recebido.total_gorduras, 0.4);
        assert.equal(recebido.itens.length, 2);
      },
    );
    await t.test(
      'falha de persistência não é apresentada como sucesso',
      async (ctx) => {
        ctx.mock.method(
          RefeicoesProvider,
          'createRefeicao',
          async () => new Error('Erro ao salvar refeição'),
        );
        assert.equal(
          (await enviar({ nomeRefeicao: 'Almoço', itens: [item] })).status,
          500,
        );
      },
    );
  } finally {
    await new Promise((resolve) => listener.close(resolve));
    await knex.destroy();
  }
});
