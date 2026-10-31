import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../config/knex';

export async function readAll(req: Request, res: Response) {
  const usuarioId = req.usuarioId;
  if (!Number.isSafeInteger(usuarioId) || Number(usuarioId) <= 0) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ erro: 'Não autenticado' });
  }

  try {
    const usuarios = await knex('usuarios')
      .where({ id: usuarioId })
      .select('id', 'nome_completo', 'email');
    return res.status(StatusCodes.OK).json(usuarios.map((usuario) => ({
      id: usuario.id,
      nome_completo: usuario.nome_completo,
      email: usuario.email,
    })));
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao buscar usuários' });
  }
}
