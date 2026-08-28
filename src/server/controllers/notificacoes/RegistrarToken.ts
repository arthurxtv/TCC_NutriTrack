import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { PushTokensProvider } from '../../database/providers/pushTokens';
import { validation } from '../../shared/middlewares';

interface IbodyProps {
  token: string;
}

export const registrarTokenValidation = validation((getSchema) => ({
  body: getSchema<IbodyProps>(yup.object().shape({
    token: yup.string().required(),
  })),
}));

export const registrarToken = async (req: Request<{}, {}, IbodyProps>, res: Response) => {
  const usuario_id = req.usuarioId;

  if (!usuario_id) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: 'Não autenticado' },
    });
  }

  const { token } = req.body;

  const resultado = await PushTokensProvider.createPushToken({ usuario_id: Number(usuario_id), token });

  if (resultado instanceof Error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: resultado.message },
    });
  }

  return res.status(StatusCodes.OK).json(resultado);
};