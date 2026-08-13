import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../config/knex';

export async function readAll(req: Request, res: Response) {
  try {
    const usuarios = await knex('usuarios').select('id', 'nome_completo', 'email');
    console.log('id',req.headers.idUsuario);
    return res.status(StatusCodes.OK).json(usuarios);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao buscar usuários' });
  }
}