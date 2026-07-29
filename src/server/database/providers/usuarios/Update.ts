import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../config/knex';
import { Usuario_update } from '../../types/Usuario';

export async function update(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const dados: Usuario_update = req.body;
    const [usuarioAtualizado] = await knex('usuarios').where({ id }).update(dados).returning('*');
    return res.status(StatusCodes.OK).json(usuarioAtualizado);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao atualizar usuário' });
  }
}