import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../config/knex';

export async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const [usuarioDeletado] = await knex('usuarios').where({ id }).del().returning('*');
    return res.status(StatusCodes.OK).json(usuarioDeletado);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao deletar usuário' });
  }
}