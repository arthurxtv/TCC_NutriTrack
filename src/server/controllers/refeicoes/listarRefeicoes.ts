import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { RefeicoesProvider } from '../../database/providers/refeicoes/Index';

export const listarRefeicoes = async (req: Request, res: Response) => {
  const usuario_id = req.usuarioId;

  if (!usuario_id) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: 'Não autenticado' }
    });
  }

  const resultado = await RefeicoesProvider.buscarRefeicoes(usuario_id);

  if (resultado instanceof Error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: resultado.message }
    });
  }

  return res.status(StatusCodes.OK).json(resultado);
};