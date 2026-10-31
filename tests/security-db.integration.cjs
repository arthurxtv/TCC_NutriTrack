// Explicit local integration check: creates and removes a separate database, never production data.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const path = require('node:path');
const { Client } = require('pg');
const bcrypt = require('bcrypt');
const nomeBanco = `nutritrack_security_${process.pid}_${randomBytes(4).toString('hex')}`;
const connection = { host: '127.0.0.1', port: 5432, user: 'postgres', password: '', database: nomeBanco };
Object.assign(process.env, {
  DB_HOST: connection.host, DB_PORT: '5432', DB_USER: connection.user,
  DB_PASSWORD: '', DB_DATABASE: nomeBanco, JWT_SECRET: randomBytes(32).toString('hex'),
});

test('segurança com PostgreSQL real em banco temporário', { timeout: 30000 }, async (t) => {
  const admin = new Client({ ...connection, database: 'postgres' });
  await admin.connect();
  let db;
  try {
    await admin.query(`CREATE DATABASE "${nomeBanco}"`);
    require('ts-node').register({ project: path.join(__dirname, '../src/tsconfig.json'), transpileOnly: true });
    db = require('../build/server/database/config/knex').default;
    await db.migrate.latest({ directory: path.join(__dirname, '../migrations'), loadExtensions: ['.ts'] });
    const { RecuperacaoSenhaService: recuperacao } = require('../build/server/shared/services/recuperacaoSenhaService');
    const { SessaoService: sessoes } = require('../build/server/shared/services/sessaoService');
    const senhaInicial = 'senha-local-de-teste';
    const [usuario] = await db('usuarios').insert({ nome_completo: 'Teste Segurança', email: 'seguranca@example.test', senha: await bcrypt.hash(senhaInicial, 10) }).returning('*');
    let codigo;
    await t.test('guarda apenas SHA-256 e substitui o código anterior', async () => {
      const primeiro = await recuperacao.criar(usuario.email);
      codigo = await recuperacao.criar(usuario.email);
      const registros = await db('tokens_recuperacao_senha').where({ id_usuario: usuario.id });
      assert.equal(registros.length, 1);
      assert.equal(registros[0].token_hash, createHash('sha256').update(codigo.token).digest('hex'));
      assert.ok(!JSON.stringify(registros).includes(codigo.token));
      assert.equal(await recuperacao.redefinir(primeiro.token, 'senha-nunca-aplicada'), false);
      assert.equal(await sessoes.validar(usuario.id, 0), true);
    });
    await t.test('não aceita códigos expirados nem altera a senha', async () => {
      await db('tokens_recuperacao_senha').where({ id_usuario: usuario.id }).update({ expira_em: new Date(Date.now() - 1000) });
      assert.equal(await recuperacao.redefinir(codigo.token, 'senha-invalida'), false);
      assert.ok(await bcrypt.compare(senhaInicial, (await db('usuarios').where({ id: usuario.id }).first()).senha));
    });
    await t.test('duas tentativas simultâneas consomem uma vez e revogam sessões antigas', async () => {
      codigo = await recuperacao.criar(usuario.email);
      const senhas = ['senha-primeira-tentativa', 'senha-segunda-tentativa'];
      const resultados = await Promise.all(senhas.map((senha) => recuperacao.redefinir(codigo.token, senha)));
      assert.equal(resultados.filter(Boolean).length, 1);
      const atualizado = await db('usuarios').where({ id: usuario.id }).first();
      assert.equal(atualizado.auth_version, 1);
      assert.ok(await bcrypt.compare(senhas[resultados.indexOf(true)], atualizado.senha));
      assert.equal(await recuperacao.redefinir(codigo.token, 'senha-reutilizada'), false);
      assert.equal(await sessoes.validar(usuario.id, 0), false);
      assert.equal(await sessoes.validar(usuario.id, 1), true);
    });
    await t.test('falha ao atualizar a senha reverte o consumo do código', async () => {
      codigo = await recuperacao.criar(usuario.email);
      await db.schema.raw('ALTER TABLE usuarios ADD CONSTRAINT teste_versao CHECK (auth_version = 1)');
      await assert.rejects(recuperacao.redefinir(codigo.token, 'senha-rollback'));
      assert.equal((await db('tokens_recuperacao_senha').where({ id_usuario: usuario.id })).length, 1);
      assert.equal((await db('usuarios').where({ id: usuario.id }).first()).auth_version, 1);
      await db.schema.raw('ALTER TABLE usuarios DROP CONSTRAINT teste_versao');
      assert.equal(await recuperacao.redefinir(codigo.token, 'senha-apos-rollback'), true);
      assert.equal(await sessoes.validar(usuario.id, 1), false);
    });
    await t.test('nova emissão, revogação e exclusão da conta não deixam códigos utilizáveis', async () => {
      codigo = await recuperacao.criar(usuario.email);
      await recuperacao.revogar(codigo.token);
      assert.equal(await recuperacao.redefinir(codigo.token, 'senha-revogada'), false);
      await recuperacao.criar(usuario.email);
      await db('usuarios').where({ id: usuario.id }).delete();
      assert.equal((await db('tokens_recuperacao_senha')).length, 0);
      assert.equal(await sessoes.validar(usuario.id, 2), false);
      assert.equal(await recuperacao.criar('inexistente@example.test'), null);
    });
    await t.test('migração não é reaplicada e rollback remove somente a estrutura nova', async () => {
      const [, pendentes] = await db.migrate.latest({ directory: path.join(__dirname, '../migrations'), loadExtensions: ['.ts'] });
      assert.equal(pendentes.length, 0);
      const migration = require('../migrations/20261031120000_seguranca_sessoes_recuperacao.ts');
      await migration.down(db);
      assert.equal(await db.schema.hasTable('usuarios'), true);
      assert.equal(await db.schema.hasTable('tokens_recuperacao_senha'), false);
      assert.equal(await db.schema.hasColumn('usuarios', 'auth_version'), false);
      await migration.up(db);
    });
  } finally {
    if (db) await db.destroy();
    await admin.query(`DROP DATABASE IF EXISTS "${nomeBanco}" WITH (FORCE)`);
    await admin.end();
  }
});
