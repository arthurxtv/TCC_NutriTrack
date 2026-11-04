const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const net = require('node:net');
const { EmailService } = require('../build/server/shared/services/emailService');

const remetente = 'remetente@example.test';
const destinatario = 'destinatario@example.test';
const senha = 'senha-ficticia-exclusiva-dos-testes';
const token = 'codigo-ficticio-que-nao-pode-aparecer-em-logs';

test('diagnóstico de recuperação mantém SMTP Gmail sem expor informações privadas', async (t) => {
  const anteriores = { EMAIL_USER: process.env.EMAIL_USER, EMAIL_SENHA: process.env.EMAIL_SENHA };
  process.env.EMAIL_USER = remetente;
  process.env.EMAIL_SENHA = senha;
  const criarTransporteReal = nodemailer.createTransport;
  // Falha imediatamente se um cenário tentar abrir transporte real sem um mock próprio.
  t.mock.method(nodemailer, 'createTransport', () => assert.fail('Não pode abrir conexão SMTP real.'));
  const erroSeguro = (codigo) => (erro) => {
    assert.equal(erro.code, codigo);
    for (const privado of [remetente, destinatario, senha, token, 'detalhes-privados']) {
      assert.ok(!String(erro.stack).includes(privado));
    }
    return true;
  };
  try {
    await t.test('classifica autenticação, timeout, DNS, conexão, TLS e rejeição por códigos conhecidos', () => {
      const casos = {
        EAUTH: 'EAUTH', ETIMEDOUT: 'ETIMEDOUT', ETIMEOUT: 'ETIMEDOUT',
        EDNS: 'EDNS', ENOTFOUND: 'EDNS', EAI_AGAIN: 'EDNS',
        ECONNECTION: 'ECONNECTION', ECONNREFUSED: 'ECONNECTION', ECONNRESET: 'ECONNECTION',
        ECONNABORTED: 'ECONNECTION', ENETUNREACH: 'ECONNECTION', EHOSTUNREACH: 'ECONNECTION', ESOCKET: 'ECONNECTION',
        ETLS: 'ETLS', EPROTO: 'ETLS', CERT_HAS_EXPIRED: 'ETLS',
        DEPTH_ZERO_SELF_SIGNED_CERT: 'ETLS', SELF_SIGNED_CERT_IN_CHAIN: 'ETLS',
        UNABLE_TO_VERIFY_LEAF_SIGNATURE: 'ETLS', UNABLE_TO_GET_ISSUER_CERT_LOCALLY: 'ETLS',
        ERR_TLS_CERT_ALTNAME_INVALID: 'ETLS',
        EENVELOPE: 'EREJECTED', EMESSAGE: 'EREJECTED', EREJECTED: 'EREJECTED', ECONFIG: 'ECONFIG',
      };
      for (const [code, esperado] of Object.entries(casos)) {
        assert.equal(EmailService.diagnostico({ code, message: senha, response: token }), esperado);
        if (esperado === 'ETLS') {
          assert.equal(EmailService.diagnostico({ code: 'ESOCKET', originalCode: code, message: senha }), 'ETLS');
        }
      }
      assert.equal(EmailService.diagnostico({ code: 'ESOCKET', originalCode: token }), 'ECONNECTION');
      assert.equal(EmailService.diagnostico({ code: 'ESOCKET', originalCode: 'ESOCKET' }), 'ECONNECTION');
      for (const erro of [null, undefined, senha, {}, { code: token }, { code: { secreto: senha } }, new Error(token)]) {
        assert.equal(EmailService.diagnostico(erro), 'EUNKNOWN');
      }
    });

    await t.test('credenciais ausentes ou em branco não abrem transporte SMTP', async () => {
      for (const campo of ['EMAIL_USER', 'EMAIL_SENHA']) {
        for (const valor of [undefined, '', '   ']) {
          process.env.EMAIL_USER = remetente; process.env.EMAIL_SENHA = senha;
          if (valor === undefined) delete process.env[campo]; else process.env[campo] = valor;
          await assert.rejects(EmailService.enviarRecuperacao(destinatario, token), erroSeguro('ECONFIG'));
        }
      }
      process.env.EMAIL_USER = remetente; process.env.EMAIL_SENHA = senha;
    });

    await t.test('mantém remetente e código exatos, limita cada etapa e fecha os recursos no sucesso', async (ctx) => {
      let fechamentos = 0;
      const criar = ctx.mock.method(nodemailer, 'createTransport', (opcoes) => {
        assert.equal(opcoes.service, 'gmail');
        assert.equal(opcoes.auth.user, remetente); assert.equal(opcoes.auth.pass, senha);
        for (const campo of ['dnsTimeout', 'connectionTimeout', 'greetingTimeout', 'socketTimeout']) {
          assert.ok(opcoes[campo] > 0 && opcoes[campo] <= 10000, `${campo} deve limitar a espera`);
        }
        assert.equal(opcoes.logger, false); assert.equal(opcoes.debug, false);
        assert.notEqual(opcoes.tls?.rejectUnauthorized, false);
        return {
          sendMail: async (email) => {
            assert.equal(email.from.address, remetente); assert.equal(email.to, destinatario);
            assert.ok(email.html.includes(token));
            return { accepted: [destinatario], rejected: [] };
          },
          close() { fechamentos++; },
        };
      });
      await EmailService.enviarRecuperacao(destinatario, token);
      assert.equal(criar.mock.callCount(), 1); assert.equal(fechamentos, 1);
    });

    await t.test('erros do SMTP tornam-se categorias seguras e fecham o transporte', async (ctx) => {
      for (const detalhes of [
        ...['EAUTH', 'ETIMEDOUT', 'ENOTFOUND', 'ECONNREFUSED', 'CERT_HAS_EXPIRED', 'EENVELOPE', token].map((code) => ({ code })),
        { code: 'ESOCKET', originalCode: 'CERT_HAS_EXPIRED' },
      ]) {
        const original = Object.assign(new Error(`detalhes-privados ${senha} ${destinatario} ${token}`), detalhes, { response: token });
        let fechamentos = 0;
        const criar = ctx.mock.method(nodemailer, 'createTransport', () => ({
          sendMail: async () => { throw original; }, close() { fechamentos++; },
        }));
        await assert.rejects(EmailService.enviarRecuperacao(destinatario, token), erroSeguro(EmailService.diagnostico(original)));
        assert.equal(fechamentos, 1); criar.mock.restore();
      }
    });

    await t.test('rejeição de destinatário não é tratada como entrega aceita', async (ctx) => {
      for (const resultado of [undefined, { accepted: [], rejected: [destinatario] }, { accepted: [destinatario], rejected: [destinatario] }]) {
        let fechamentos = 0;
        const criar = ctx.mock.method(nodemailer, 'createTransport', () => ({
          sendMail: async () => resultado, close() { fechamentos++; },
        }));
        await assert.rejects(EmailService.enviarRecuperacao(destinatario, token), erroSeguro('EREJECTED'));
        assert.equal(fechamentos, 1); criar.mock.restore();
      }
    });

    await t.test('falha síncrona na criação do transporte também é sanitizada', async (ctx) => {
      ctx.mock.method(nodemailer, 'createTransport', () => { throw Object.assign(new Error(senha), { code: 'EAUTH' }); });
      await assert.rejects(EmailService.enviarRecuperacao(destinatario, token), erroSeguro('EAUTH'));
    });

    await t.test('Nodemailer real encerra a espera por um servidor local que não envia saudação', async (ctx) => {
      const conexoes = new Set();
      let recebeuDados = false;
      const servidor = net.createServer((socket) => {
        conexoes.add(socket);
        socket.on('data', () => { recebeuDados = true; });
        socket.on('close', () => conexoes.delete(socket));
      });
      servidor.listen(0, '127.0.0.1');
      await new Promise((resolve) => servidor.once('listening', resolve));
      ctx.mock.method(nodemailer, 'createTransport', (opcoes) => criarTransporteReal({
        ...opcoes, service: undefined, host: '127.0.0.1', port: servidor.address().port,
        secure: false, ignoreTLS: true,
        // Só neste teste, acelera a etapa de saudação. Nenhum e-mail é transmitido.
        greetingTimeout: 50,
      }));
      try {
        await assert.rejects(EmailService.enviarRecuperacao(destinatario, token), erroSeguro('ETIMEDOUT'));
        assert.equal(recebeuDados, false, 'Não deve transmitir autenticação nem mensagem antes da saudação.');
      } finally {
        for (const socket of conexoes) socket.destroy();
        await new Promise((resolve) => servidor.close(resolve));
      }
    });
  } finally {
    for (const [campo, valor] of Object.entries(anteriores)) {
      if (valor === undefined) delete process.env[campo]; else process.env[campo] = valor;
    }
  }
});
