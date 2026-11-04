import nodemailer from 'nodemailer';

type DiagnosticoEmail = 'EAUTH' | 'ETIMEDOUT' | 'EDNS' | 'ECONNECTION' | 'ETLS' | 'EREJECTED' | 'ECONFIG' | 'EUNKNOWN';

class ErroEnvioRecuperacao extends Error {
  constructor(public readonly code: DiagnosticoEmail) {
    super('Não foi possível entregar o e-mail de recuperação.');
  }
}

function diagnostico(erro: unknown): DiagnosticoEmail {
  // Não ler ou registrar message, response, endereço, senha ou código de recuperação.
  const detalhe = erro as { code?: unknown; originalCode?: unknown } | null;
  const codigo = detalhe?.code;
  // Nodemailer preserva o código de certificado ao encapsulá-lo como ESOCKET.
  if (codigo === 'ESOCKET' && typeof detalhe?.originalCode === 'string'
    && detalhe.originalCode !== 'ESOCKET'
    && diagnostico({ code: detalhe.originalCode }) === 'ETLS') return 'ETLS';
  switch (codigo) {
    case 'EAUTH': return 'EAUTH';
    case 'ETIMEDOUT': case 'ETIMEOUT': return 'ETIMEDOUT';
    case 'EDNS': case 'ENOTFOUND': case 'EAI_AGAIN': return 'EDNS';
    case 'ECONNECTION': case 'ECONNREFUSED': case 'ECONNRESET': case 'ECONNABORTED':
    case 'ENETUNREACH': case 'EHOSTUNREACH': case 'ESOCKET': return 'ECONNECTION';
    case 'ETLS': case 'EPROTO': case 'CERT_HAS_EXPIRED': case 'DEPTH_ZERO_SELF_SIGNED_CERT':
    case 'SELF_SIGNED_CERT_IN_CHAIN': case 'UNABLE_TO_VERIFY_LEAF_SIGNATURE':
    case 'UNABLE_TO_GET_ISSUER_CERT_LOCALLY': case 'ERR_TLS_CERT_ALTNAME_INVALID': return 'ETLS';
    case 'EREJECTED': case 'EENVELOPE': case 'EMESSAGE': return 'EREJECTED';
    case 'ECONFIG': return 'ECONFIG';
    default: return 'EUNKNOWN';
  }
}

export const EmailService = {
  diagnostico,

  async enviarRecuperacao(email: string, token: string): Promise<void> {
    if (!process.env.EMAIL_USER?.trim() || !process.env.EMAIL_SENHA?.trim()) {
      throw new ErroEnvioRecuperacao('ECONFIG');
    }
    let transporte: ReturnType<typeof nodemailer.createTransport> | undefined;
    try {
      transporte = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_SENHA },
        dnsTimeout: 8000,
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
        logger: false,
        debug: false,
      });
      const resultado = await transporte.sendMail({
        from: { name: 'Equipe NutriTrack', address: process.env.EMAIL_USER },
        to: email,
        subject: 'Recuperação de senha',
        html: `<p>Use o código abaixo no app para redefinir sua senha:</p><h2>${token}</h2><p>Válido por 15 minutos. Use somente uma vez.</p>`,
      });
      if (!resultado?.accepted?.length || resultado.rejected?.length) {
        throw new ErroEnvioRecuperacao('EREJECTED');
      }
    } catch (erro) {
      throw new ErroEnvioRecuperacao(diagnostico(erro));
    } finally {
      transporte?.close();
    }
  },
};
