import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { analisarImagemRefeicao } from '../../shared/services';

export const analisarRefeicao = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      erros: { default: 'Nenhuma imagem enviada' }
    });
  }

  try {
    const imagemBase64 = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;

    const resultado = await analisarImagemRefeicao(imagemBase64, mimeType);

    return res.status(StatusCodes.OK).json(resultado);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: 'Erro ao analisar imagem' }
    });
  }
};