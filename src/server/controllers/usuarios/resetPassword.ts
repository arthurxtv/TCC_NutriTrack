import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { UsuariosProvider } from "../../database/providers/usuarios";
import { validation } from "../../shared/middlewares";
import { JWTservice } from '../../shared/services';

interface IBodyProps {
  token: string;
  novaSenha: string;
}

export const resetPasswordValidation = validation((getSchema) => ({
  body: getSchema<IBodyProps>(yup.object().shape({
    token: yup.string().required(),
    novaSenha: yup.string().required().min(6),
  }))
}));

export const reset_password = async (req: Request<{}, {}, IBodyProps>, res: Response) => {
  const { token, novaSenha } = req.body;

  const jwtData = JWTservice.verify(token);

  if (jwtData === 'JWT_SECRET não foi encontrado') {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: 'Erro ao verificar o token' }
    });
  }
  if (jwtData === 'Token inválido') {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: 'Token inválido ou expirado' }
    });
  }

  const finalidade = (jwtData as unknown as { purpose?: string }).purpose;
  if (finalidade !== 'reset') {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: 'Token inválido ou expirado' }
    });
  }

  //const senhaHasheada = await senhaCriptografada(novaSenha);

  const resultado = await UsuariosProvider.update(Number(jwtData.uid), novaSenha);

  if (resultado instanceof Error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: 'Erro ao atualizar senha' }
    });
  }

  return res.status(StatusCodes.OK).json({ resultado: 'Senha atualizada com sucesso' });
};
