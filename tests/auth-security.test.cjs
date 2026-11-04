const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.DB_HOST = '127.0.0.1';
process.env.DB_PORT = '1';
const { server } = require('../build/server/Server');
const { JWTservice } = require('../build/server/shared/services/JWTservices');
const { SessaoService } = require('../build/server/shared/services/sessaoService');
const { RecuperacaoSenhaService } = require('../build/server/shared/services/recuperacaoSenhaService');
const { EmailService } = require('../build/server/shared/services/emailService');
const { UsuariosProvider } = require('../build/server/database/providers/usuarios');
const knex = require('../build/server/database/config/knex').default;

test('autenticação: finalidade, versão de sessão e recuperação de uso único', async (t) => {
  t.mock.method(knex.client, 'acquireConnection', async () => {
    assert.fail('Teste isolado não pode abrir conexão com banco.');
  });
  const listener = server.listen(0, '127.0.0.1');
  await new Promise((resolve) => listener.once('listening', resolve));
  const base = `http://127.0.0.1:${listener.address().port}`;
  const perfil = { id: 42, nome_completo: 'Pessoa Teste' };
  const assinar = (payload, opcoes = { expiresIn: '15m' }) => jwt.sign(payload, process.env.JWT_SECRET, opcoes);
  const claims = { uid: 42, purpose: 'access', authVersion: 3 };
  const getPerfil = (token, authorization) => fetch(base + '/perfil', {
    headers: authorization !== undefined ? { Authorization: authorization } : token ? { Authorization: `Bearer ${token}` } : {},
  });
  const post = (rota, body) => fetch(base + rota, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const emailAnterior = process.env.EMAIL_USER;
  const senhaEmailAnterior = process.env.EMAIL_SENHA;

  try {
    await t.test('rejeita JWTs legados, de recuperação, malformados ou expirados antes de consultar sessão', async (ctx) => {
      const validar = ctx.mock.method(SessaoService, 'validar', async () => {
        assert.fail('JWT inválido não pode consultar o banco de sessões.');
      });
      const tokens = [
        assinar({ uid: 42 }),
        assinar({ uid: 42, authVersion: 3 }),
        assinar({ uid: 42, purpose: 'reset', authVersion: 3 }),
        assinar({ ...claims, uid: '42' }),
        assinar({ ...claims, uid: 0 }),
        assinar({ ...claims, uid: -1 }),
        assinar({ ...claims, uid: 1.5 }),
        assinar({ ...claims, uid: Number.MAX_SAFE_INTEGER + 1 }),
        assinar({ purpose: 'access', authVersion: 3 }),
        assinar({ uid: 42, purpose: 'access' }),
        assinar({ ...claims, authVersion: '3' }),
        assinar({ ...claims, authVersion: -1 }),
        assinar({ ...claims, authVersion: 1.5 }),
        assinar(claims, {}),
        assinar(claims, { expiresIn: -1 }),
        assinar(claims, { expiresIn: '15m', algorithm: 'HS384' }),
        jwt.sign(claims, randomBytes(32).toString('hex'), { expiresIn: '15m' }),
        'nao-e-um-jwt',
      ];
      for (const token of tokens) assert.equal((await getPerfil(token)).status, 401);
      for (const authorization of ['Basic abc', 'Bearer', 'Bearer abc extra']) {
        assert.equal((await getPerfil(undefined, authorization)).status, 401);
      }
      assert.equal((await getPerfil()).status, 401);
      assert.equal(validar.mock.callCount(), 0);
    });

    await t.test('sessão válida consulta UID e versão e permite acesso ao próprio perfil', async (ctx) => {
      const validar = ctx.mock.method(SessaoService, 'validar', async (uid, versao) => {
        assert.equal(uid, 42); assert.equal(versao, 3); return true;
      });
      ctx.mock.method(UsuariosProvider, 'buscarPerfil', async (uid) => {
        assert.equal(uid, 42); return perfil;
      });
      const resposta = await getPerfil(JWTservice.sign(claims));
      assert.equal(resposta.status, 200);
      assert.deepEqual(await resposta.json(), perfil);
      assert.equal(validar.mock.callCount(), 1);
    });

    await t.test('sessão revogada ou conta removida não alcança o controller', async (ctx) => {
      ctx.mock.method(SessaoService, 'validar', async () => false);
      ctx.mock.method(UsuariosProvider, 'buscarPerfil', async () => {
        assert.fail('Sessão revogada não pode consultar perfil.');
      });
      assert.equal((await getPerfil(assinar(claims))).status, 401);
    });

    await t.test('indisponibilidade do banco de sessões retorna 503 sem autenticar', async (ctx) => {
      ctx.mock.method(SessaoService, 'validar', async () => { throw new Error('Banco indisponível'); });
      ctx.mock.method(UsuariosProvider, 'buscarPerfil', async () => {
        assert.fail('Falha de sessão não pode liberar acesso.');
      });
      assert.equal((await getPerfil(assinar(claims))).status, 503);
    });

    await t.test('SMTP não configurado retorna 503 antes de consultar conta ou gerar código', async (ctx) => {
      const avisos = [];
      const senhasSMTP = [];
      ctx.mock.method(console, 'warn', (...args) => avisos.push(args));
      ctx.mock.method(RecuperacaoSenhaService, 'criar', async () => {
        assert.fail('Credenciais ausentes devem ser detectadas antes de consultar conta.');
      });
      ctx.mock.method(EmailService, 'enviarRecuperacao', async () => assert.fail('Não pode enviar e-mail.'));
      for (const ausente of ['EMAIL_USER', 'EMAIL_SENHA']) {
        process.env.EMAIL_USER = 'smtp-test@example.test';
        process.env.EMAIL_SENHA = randomBytes(16).toString('hex');
        senhasSMTP.push(process.env.EMAIL_SENHA);
        delete process.env[ausente];
        assert.equal((await post('/esqueciSenha', { email: 'pessoa@example.test' })).status, 503);
      }
      assert.equal(avisos.length, 2);
      for (const args of avisos) {
        assert.ok(args.every((arg) => typeof arg === 'string'), 'Diagnóstico não deve registrar objetos internos.');
        const aviso = args.join(' ');
        assert.ok(!aviso.includes('smtp-test@example.test'), 'Diagnóstico não deve registrar endereço.');
        assert.ok(!aviso.includes('pessoa@example.test'), 'Diagnóstico não deve registrar destinatário.');
        assert.ok(senhasSMTP.every((senha) => !aviso.includes(senha)), 'Diagnóstico não deve registrar senha.');
        assert.ok(/\bECONFIG\b/.test(aviso), 'Configuração ausente deve registrar somente a categoria ECONFIG.');
      }
    });

    await t.test('recuperação retorna a mesma resposta para conta existente, inexistente e falha SMTP', async (ctx) => {
      process.env.EMAIL_USER = 'smtp-test@example.test';
      process.env.EMAIL_SENHA = randomBytes(16).toString('hex');
      const token = randomBytes(32).toString('base64url');
      const senhaSMTP = process.env.EMAIL_SENHA;
      const detalheInterno = `detalhe-SMTP-nao-publicavel ${process.env.EMAIL_USER} pessoa@example.test ${token} ${senhaSMTP}`;
      const erroSMTP = Object.assign(new Error(detalheInterno), {
        code: 'ETIMEDOUT',
        response: detalheInterno,
      });
      const avisos = [];
      ctx.mock.method(console, 'warn', (...args) => avisos.push(args));
      const diagnostico = ctx.mock.method(EmailService, 'diagnostico', (erro) => {
        assert.ok(erro === erroSMTP, 'O controller deve classificar o erro capturado pelo serviço.');
        return 'ETIMEDOUT';
      });
      let existe = true;
      let falhaSMTP = false;
      const criar = ctx.mock.method(RecuperacaoSenhaService, 'criar', async (email) => {
        assert.equal(email, 'pessoa@example.test');
        return existe ? { token, email } : null;
      });
      const enviar = ctx.mock.method(EmailService, 'enviarRecuperacao', async (email, codigo) => {
        assert.equal(email, 'pessoa@example.test'); assert.equal(codigo, token);
        if (falhaSMTP) throw erroSMTP;
      });
      const revogar = ctx.mock.method(RecuperacaoSenhaService, 'revogar', async (codigo) => {
        assert.equal(codigo, token);
      });
      const respostas = [];
      for (const estado of ['existe', 'ausente', 'falhaSMTP']) {
        existe = estado !== 'ausente'; falhaSMTP = estado === 'falhaSMTP';
        const resposta = await post('/esqueciSenha', { email: 'pessoa@example.test' });
        assert.equal(resposta.status, 200);
        const mensagem = await resposta.json();
        assert.equal(typeof mensagem, 'string');
        assert.ok(!mensagem.includes(token));
        assert.ok(!mensagem.includes('pessoa@example.test'));
        assert.ok(!mensagem.includes(detalheInterno));
        assert.ok(!mensagem.includes(senhaSMTP));
        assert.ok(!mensagem.includes('ETIMEDOUT'), 'Diagnóstico é somente interno, não parte da resposta pública.');
        respostas.push(mensagem);
      }
      assert.equal(respostas[0], respostas[1]); assert.equal(respostas[0], respostas[2]);
      assert.equal(criar.mock.callCount(), 3);
      assert.equal(enviar.mock.callCount(), 2);
      assert.equal(revogar.mock.callCount(), 1);
      assert.equal(diagnostico.mock.callCount(), 1);
      assert.equal(avisos.length, 1);
      assert.ok(avisos[0].every((arg) => typeof arg === 'string'), 'Diagnóstico não deve registrar o erro bruto.');
      const aviso = avisos[0].join(' ');
      for (const privado of [detalheInterno, token, senhaSMTP, 'smtp-test@example.test', 'pessoa@example.test']) {
        assert.ok(!aviso.includes(privado), 'Diagnóstico não deve registrar erro bruto, código, senha ou endereço.');
      }
      assert.ok(/\bETIMEDOUT\b/.test(aviso), 'Log deve usar a categoria retornada por EmailService.diagnostico.');
    });

    await t.test('redefinição encaminha o código ao serviço e rejeita reutilização ou JWT de acesso', async (ctx) => {
      const token = randomBytes(32).toString('base64url');
      const novaSenha = randomBytes(16).toString('hex');
      let consumido = false;
      const redefinir = ctx.mock.method(RecuperacaoSenhaService, 'redefinir', async (codigo, senha) => {
        assert.equal(senha, novaSenha);
        if (codigo !== token || consumido) return false;
        consumido = true; return true;
      });
      const primeira = await post('/redefinirSenha', { token, novaSenha });
      assert.equal(primeira.status, 200);
      assert.deepEqual(await primeira.json(), { resultado: 'Senha atualizada com sucesso' });
      assert.equal((await post('/redefinirSenha', { token, novaSenha })).status, 401);
      assert.equal((await post('/redefinirSenha', { token: assinar(claims), novaSenha })).status, 401);
      assert.equal((await post('/redefinirSenha', { token: 'codigo-invalido', novaSenha })).status, 401);
      assert.equal(redefinir.mock.callCount(), 4);
    });

    await t.test('redefinição rejeita valores inválidos antes do serviço e distingue falha de persistência', async (ctx) => {
      const redefinir = ctx.mock.method(RecuperacaoSenhaService, 'redefinir', async () => {
        throw new Error('Falha de persistência');
      });
      const token = randomBytes(32).toString('base64url');
      for (const body of [
        { token, novaSenha: 'curta' },
        { token, novaSenha: 'á'.repeat(37) },
        { token, novaSenha: 123456 },
        { novaSenha: 'senha-de-teste' },
        { token: 'a'.repeat(513), novaSenha: 'senha-de-teste' },
      ]) assert.equal((await post('/redefinirSenha', body)).status, 400);
      assert.equal(redefinir.mock.callCount(), 0);
      assert.equal((await post('/redefinirSenha', { token, novaSenha: 'senha-de-teste' })).status, 503);
      assert.equal(redefinir.mock.callCount(), 1);
    });
  } finally {
    if (emailAnterior === undefined) delete process.env.EMAIL_USER;
    else process.env.EMAIL_USER = emailAnterior;
    if (senhaEmailAnterior === undefined) delete process.env.EMAIL_SENHA;
    else process.env.EMAIL_SENHA = senhaEmailAnterior;
    await new Promise((resolve) => listener.close(resolve));
    await knex.destroy();
  }
});
