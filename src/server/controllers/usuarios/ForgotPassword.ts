import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { validation } from '../../shared/middlewares';
import { RecuperacaoSenhaService } from '../../shared/services/recuperacaoSenhaService';
import { EmailService } from '../../shared/services/emailService';

interface IbodyProps { email: string }

export const forgot_PasswordValidation = validation((getSchema) => ({
  body: getSchema<IbodyProps>(yup.object().shape({
    email: yup.string().strict().required().email().min(5).max(254),
  })),
}));

export const forgot_password = async (req: Request<{}, {}, IbodyProps>, res: Response) => {
  // Verifica configuração antes da consulta para não distinguir contas quando o SMTP está indisponível.
  if (!process.env.EMAIL_USER?.trim() || !process.env.EMAIL_SENHA?.trim()) {
    console.warn('Recuperação de senha indisponível. Diagnóstico SMTP: ECONFIG.');
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ erros: { default: 'Recuperação de senha indisponível no momento' } });
  }
  const confirmar = () => res.status(StatusCodes.OK).json('Se o e-mail estiver cadastrado, enviaremos um código de recuperação.');
  try {
    const recuperacao = await RecuperacaoSenhaService.criar(req.body.email.trim());
    if (recuperacao) {
      try {
        await EmailService.enviarRecuperacao(recuperacao.email, recuperacao.token);
      } catch (erro) {
        try { await RecuperacaoSenhaService.revogar(recuperacao.token); } catch { /* Expira em 15 minutos. */ }
        // Não registrar token, endereço ou erro SMTP que possa conter credenciais.
        console.warn(`Não foi possível entregar um e-mail de recuperação. Diagnóstico SMTP: ${EmailService.diagnostico(erro)}.`);
      }
    }
    // Mesma resposta para contas inexistentes: não expor a lista de usuários.
    return confirmar();
  } catch {
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ erros: { default: 'Não foi possível solicitar a recuperação de senha' } });
  }
};
