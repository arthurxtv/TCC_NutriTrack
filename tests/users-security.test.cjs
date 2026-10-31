const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '1';
const { server } = require('../build/server/Server');
const { JWTservice } = require('../build/server/shared/services/JWTservices');
const { SessaoService } = require('../build/server/shared/services/sessaoService');
const knex = require('../build/server/database/config/knex').default;

test('usuários: leitura e exclusão respeitam o dono da sessão', async (t) => {
  t.mock.method(SessaoService, 'validar', async (uid) => uid === 42);
  t.mock.method(knex.client, 'acquireConnection', async () => {
    assert.fail('Teste isolado não pode abrir uma conexão com o banco.');
  });
  t.mock.method(knex.client, 'runner', () => {
    assert.fail('Requisição rejeitada não pode consultar o banco.');
  });
  const listener = server.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  const base = `http://127.0.0.1:${listener.address().port}`;
  const token = JWTservice.sign({ uid: 42 });
  const enviar = (rota, method = 'GET', autenticado = true, headers = {}) => fetch(base + rota, {
    method,
    headers: { ...(autenticado ? { Authorization: `Bearer ${token}` } : {}), ...headers },
  });
  const usuario = { id: 42, nome_completo: 'Pessoa Teste', email: 'teste@example.test' };

  try {
    await t.test('listagem e exclusão exigem autenticação sem acessar o banco', async () => {
      assert.equal((await enviar('/usuarios', 'GET', false)).status, 401);
      assert.equal((await enviar('/usuarios/42', 'DELETE', false)).status, 401);
    });

    await t.test('rejeita IDs malformados antes de consultar o banco', async () => {
      for (const id of ['0', '-1', '1.5', '42abc', '042', '1e2', '9007199254740992']) {
        assert.equal((await enviar(`/usuarios/${id}`, 'DELETE')).status, 400, id);
      }
    });

    await t.test('não permite excluir outra conta mesmo com cabeçalhos forjados', async () => {
      const resposta = await enviar('/usuarios/99', 'DELETE', true, { idUsuario: '99' });
      assert.equal(resposta.status, 403);
    });

    await t.test('exclui apenas a própria conta e omite o hash da resposta', async (ctx) => {
      ctx.mock.method(knex.client, 'runner', (builder) => ({ run: async () => {
        const query = builder.toSQL();
        assert.match(query.sql, /^delete from "usuarios" where "id" = \?/);
        assert.deepEqual(query.bindings, [42]);
        assert.match(query.sql, /returning "id", "nome_completo", "email"$/);
        return [{ ...usuario, senha: 'hash-que-nao-pode-ser-exposto' }];
      } }));
      const resposta = await enviar('/usuarios/42', 'DELETE');
      assert.equal(resposta.status, 200);
      assert.deepEqual(await resposta.json(), usuario);
    });

    await t.test('retorna 404 se a própria conta já não existe', async (ctx) => {
      ctx.mock.method(knex.client, 'runner', () => ({ run: async () => [] }));
      assert.equal((await enviar('/usuarios/42', 'DELETE')).status, 404);
    });

    await t.test('GET mantém array, filtra pelo token e ignora outros IDs informados', async (ctx) => {
      ctx.mock.method(knex.client, 'runner', (builder) => ({ run: async () => {
        const query = builder.toSQL();
        assert.match(query.sql, /^select "id", "nome_completo", "email" from "usuarios" where "id" = \?$/);
        assert.deepEqual(query.bindings, [42]);
        return [{ ...usuario, senha: 'hash-que-nao-pode-ser-exposto' }];
      } }));
      const resposta = await enviar('/usuarios?id=99', 'GET', true, { idUsuario: '99' });
      assert.equal(resposta.status, 200);
      assert.deepEqual(await resposta.json(), [usuario]);
    });

    await t.test('GET devolve array vazio se a conta não existe', async (ctx) => {
      ctx.mock.method(knex.client, 'runner', () => ({ run: async () => [] }));
      const resposta = await enviar('/usuarios');
      assert.equal(resposta.status, 200);
      assert.deepEqual(await resposta.json(), []);
    });
  } finally {
    await new Promise((resolve) => listener.close(resolve));
    await knex.destroy();
  }
});
