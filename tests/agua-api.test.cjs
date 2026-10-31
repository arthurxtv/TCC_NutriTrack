const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '1';
const { server } = require('../build/server/Server');
const { JWTservice } = require('../build/server/shared/services/JWTservices');
const { SessaoService } = require('../build/server/shared/services/sessaoService');
const { AguaProvider } = require('../build/server/database/providers/agua');
const { UsuariosProvider } = require('../build/server/database/providers/usuarios');
const { HidratacaoIndisponivelError } = require('../build/server/shared/services/hidratacaoSchema');
const knex = require('../build/server/database/config/knex').default;

const perfil = {
  sexo: 'masculino', data_de_nascimento: '1990-01-01', altura: 175, peso: 70,
  nivel_de_atividade: 'sedentario', objetivo_principal: 'manter_peso',
  meta_calorica: 2000, meta_proteina: 150, meta_carboidrato: 200, meta_gordura: 67,
};
const registro = { quantidade_ml: 500, data: '2026-10-21', origem: 'garrafa' };

test('água: API autenticada, limites e isolamento entre contas', async (t) => {
  t.mock.method(SessaoService, 'validar', async () => true);
  t.mock.method(knex.client, 'acquireConnection', async () => {
    assert.fail('Teste isolado não pode abrir uma conexão com o banco.');
  });
  const listener = server.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  const base = `http://127.0.0.1:${listener.address().port}`;
  const token = JWTservice.sign({ uid: 42 });
  const enviar = (rota, method = 'GET', body, autenticado = true) => fetch(base + rota, {
    method,
    headers: { 'Content-Type': 'application/json', ...(autenticado ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  try {
    await t.test('GET, POST, DELETE e perfil exigem autenticação', async () => {
      for (const [rota, method, body] of [
        ['/agua', 'GET'], ['/agua', 'POST', registro], ['/agua/1', 'DELETE'],
        ['/usuario/completar_cadastro', 'PATCH', perfil],
      ]) assert.equal((await enviar(rota, method, body, false)).status, 401);
    });
    await t.test('valida volume, data real, origem e rejeita dono informado pelo cliente', async () => {
      for (const body of [
        { ...registro, quantidade_ml: 0 }, { ...registro, quantidade_ml: -1 },
        { ...registro, quantidade_ml: 0.5 }, { ...registro, quantidade_ml: '500' },
        { ...registro, quantidade_ml: 10001 }, { ...registro, data: '2026-02-30' },
        { ...registro, data: '21/10/2026' }, { ...registro, origem: 'outro' },
        { ...registro, id_usuario: 99 },
      ]) assert.equal((await enviar('/agua', 'POST', body)).status, 400);
      assert.equal((await enviar('/agua?data=2026-02-30')).status, 400);
      assert.equal((await enviar('/agua?data[]=2026-10-21')).status, 400);
    });
    await t.test('salva o usuário do token e devolve apenas o registro persistido', async (ctx) => {
      let recebido;
      ctx.mock.method(AguaProvider, 'criar', async (dados) => {
        recebido = dados; return { id: 7, quantidade_ml: dados.quantidade_ml, criada_em: '2026-10-21T15:00:00Z' };
      });
      const resposta = await enviar('/agua', 'POST', registro);
      assert.equal(resposta.status, 201);
      assert.deepEqual(recebido, { id_usuario: 42, quantidade_ml: 500, data_consumo: '2026-10-21', origem: 'garrafa' });
      assert.equal((await resposta.json()).id, 7);
    });
    await t.test('soma somente os registros retornados para o usuário e dia solicitados', async (ctx) => {
      ctx.mock.method(UsuariosProvider, 'buscarPerfil', async (id) => {
        assert.equal(id, 42); return { ...perfil, meta_agua_ml: 3000 };
      });
      ctx.mock.method(AguaProvider, 'listar', async (id, data) => {
        assert.equal(id, 42); assert.equal(data, '2026-10-21');
        return [{ id: 1, quantidade_ml: 500 }, { id: 2, quantidade_ml: 250 }];
      });
      const resposta = await enviar('/agua?data=2026-10-21');
      assert.equal(resposta.status, 200);
      const dados = await resposta.json();
      assert.equal(dados.total_ml, 750); assert.equal(dados.meta_agua_ml, 3000);
      assert.equal(dados.minimo_ml, 2450); assert.equal(dados.data, '2026-10-21');
    });
    await t.test('remoção sempre recebe o dono da sessão e não confirma registro de outro usuário', async (ctx) => {
      ctx.mock.method(AguaProvider, 'remover', async (idUsuario, id) => {
        assert.equal(idUsuario, 42); return id === 7;
      });
      assert.equal((await enviar('/agua/7', 'DELETE')).status, 204);
      assert.equal((await enviar('/agua/99', 'DELETE')).status, 404);
      assert.equal((await enviar('/agua/0', 'DELETE')).status, 400);
      assert.equal((await enviar('/agua/1.5', 'DELETE')).status, 400);
    });
    await t.test('não apresenta falha de persistência como sucesso nem disfarça migração ausente', async (ctx) => {
      ctx.mock.method(AguaProvider, 'criar', async () => new Error('Falha ao salvar.'));
      assert.equal((await enviar('/agua', 'POST', registro)).status, 500);
      ctx.mock.method(AguaProvider, 'criar', async () => new HidratacaoIndisponivelError());
      assert.equal((await enviar('/agua', 'POST', registro)).status, 503);
    });
    await t.test('perfil exige mínimo calculado e preserva compatibilidade com campo omitido', async (ctx) => {
      let recebido;
      ctx.mock.method(UsuariosProvider, 'completarPerfil', async (id, dados) => {
        assert.equal(id, 42); recebido = dados; return { id, ...dados };
      });
      for (const meta_agua_ml of [2000, 2450.1, '3000', 20001, null]) {
        assert.equal((await enviar('/usuario/completar_cadastro', 'PATCH', { ...perfil, meta_agua_ml })).status, 400);
      }
      assert.equal((await enviar('/usuario/completar_cadastro', 'PATCH', { ...perfil, meta_agua_ml: 2450 })).status, 200);
      assert.equal(recebido.meta_agua_ml, 2450);
      assert.equal((await enviar('/usuario/completar_cadastro', 'PATCH', perfil)).status, 200);
      assert.equal(recebido.meta_agua_ml, undefined);
      assert.equal((await enviar('/usuario/completar_cadastro', 'PATCH', { ...perfil, id: 99 })).status, 400);
    });
    await t.test('providers incluem o usuário na consulta e na exclusão SQL', async (ctx) => {
      const consultas = [];
      ctx.mock.method(knex.client, 'runner', (builder) => ({ run: async () => {
        const sql = builder.toSQL(); consultas.push(sql);
        return sql.method === 'del' ? 1 : [];
      } }));
      assert.deepEqual(await AguaProvider.listar(42, '2026-10-21'), []);
      assert.equal(await AguaProvider.remover(42, 7), true);
      assert.match(consultas[0].sql, /where "id_usuario" = \? and "data_consumo" = \?/);
      assert.deepEqual(consultas[0].bindings, [42, '2026-10-21']);
      assert.match(consultas[1].sql, /where "id" = \? and "id_usuario" = \?/);
      assert.deepEqual(consultas[1].bindings, [7, 42]);
    });
    await t.test('provider preserva meta superior ou eleva o mínimo ao atualizar peso com app antigo', async (ctx) => {
      const atualizacoes = [];
      ctx.mock.method(knex.client, 'runner', (builder) => ({ run: async () => {
        const sql = builder.toSQL();
        if (sql.method === 'first') return { meta_agua_ml: 3000 };
        atualizacoes.push(builder._single.update);
        return [{ id: 42, ...builder._single.update }];
      } }));
      const completar = require('../build/server/database/providers/usuarios/completarPerfil').completarPerfil;
      assert.equal((await completar(42, perfil)).meta_agua_ml, 3000);
      assert.equal((await completar(42, { ...perfil, peso: 100 })).meta_agua_ml, 3500);
      assert.equal(atualizacoes[0].data_de_nascimento, '1990-01-01');
    });
    await t.test('leitura de perfil usa fallback apenas quando a coluna de água está ausente', async (ctx) => {
      let consultas = 0;
      ctx.mock.method(knex.client, 'runner', (builder) => ({ run: async () => {
        consultas += 1;
        if (builder.toSQL().sql.includes('"meta_agua_ml"')) {
          throw Object.assign(new Error('column "meta_agua_ml" does not exist'), { code: '42703' });
        }
        return { id: 42, ...perfil };
      } }));
      const buscar = require('../build/server/database/providers/usuarios/buscarPerfil').buscarPerfil;
      assert.equal((await buscar(42)).meta_agua_ml, 2450);
      assert.equal(consultas, 2);
    });
    await t.test('migração cria estruturas e RLS sem truncar peso e aceita SQL previamente aplicado', async (ctx) => {
      const fs = require('node:fs');
      const vm = require('node:vm');
      const ts = require('typescript');
      const code = ts.transpileModule(fs.readFileSync(require.resolve('../migrations/20261021120000_adicionar_hidratacao.ts'), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
      }).outputText;
      const modulo = { exports: {} };
      vm.runInNewContext(code, { module: modulo, exports: modulo.exports, require });
      const db = require('knex')({ client: 'pg' });
      let existentes = false;
      const comandos = [];
      ctx.mock.method(db.client, 'acquireConnection', async () => assert.fail('Migração só pode ser compilada neste teste.'));
      ctx.mock.method(db.client, 'runner', (builder) => ({ run: async () => {
        const raw = builder.toSQL();
        const consultas = Array.isArray(raw) ? raw : [raw];
        comandos.push(...consultas.map((c) => c.sql));
        if (consultas.some((c) => c.sql.includes('information_schema'))) return existentes;
        return [];
      } }));
      try {
        await modulo.exports.up(db);
        const sql = comandos.join('\n');
        assert.match(sql, /alter table "usuarios" alter column "peso" type numeric using "peso"::numeric/i);
        assert.match(sql, /create table "registros_agua"/i);
        assert.match(sql, /"quantidade_ml" integer not null/i);
        assert.match(sql, /"data_consumo" date not null/i);
        assert.match(sql, /on delete CASCADE/i);
        assert.match(sql, /enable row level security/i);
        existentes = true; comandos.length = 0;
        await modulo.exports.up(db);
        assert.doesNotMatch(comandos.join('\n'), /create table|add column/i);
        comandos.length = 0;
        await modulo.exports.down(db);
        assert.match(comandos.join('\n'), /drop table if exists "registros_agua"/i);
        assert.doesNotMatch(comandos.join('\n'), /type integer/i);
      } finally { await db.destroy(); }
    });
  } finally {
    await new Promise((resolve) => listener.close(resolve));
    await knex.destroy();
  }
});
