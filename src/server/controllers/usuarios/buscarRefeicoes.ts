import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { UsuariosProvider } from '../../database/providers/usuarios';

export const buscarRef = async (req: Request, res: Response) => {
  const result = await UsuariosProvider.buscarRefeicoes(Number(req.usuarioId));

  if (result instanceof Error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: {
        default: result.message,
      }
    });
  }
  return res.status(StatusCodes.OK).json(result);

}