import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { validation } from '../../shared/middlewares';
import { RecuperacaoSenhaService } from '../../shared/services/recuperacaoSenhaService';

interface IBodyProps { token: string; novaSenha: string }

export const resetPasswordValidation = validation((getSchema) => ({
  body: getSchema<IBodyProps>(yup.object().shape({
    token: yup.string().strict().required().max(512),
    novaSenha: yup.string().strict().required().min(6).test('limite-bcrypt', 'A senha deve ter até 72 bytes',
      (valor) => !valor || Buffer.byteLength(valor, 'utf8') <= 72),
  })),
}));

export const reset_password = async (req: Request<{}, {}, IBodyProps>, res: Response) => {
  try {
    const alterou = await RecuperacaoSenhaService.redefinir(req.body.token, req.body.novaSenha);
    if (!alterou) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ erros: { default: 'Código inválido ou expirado' } });
    }
    return res.status(StatusCodes.OK).json({ resultado: 'Senha atualizada com sucesso' });
  } catch {
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ erros: { default: 'Não foi possível atualizar a senha' } });
  }
};
