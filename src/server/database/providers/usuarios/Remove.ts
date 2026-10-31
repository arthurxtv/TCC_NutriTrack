import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../config/knex';

export async function remove(req: Request, res: Response) {
  const usuarioId = req.usuarioId;
  if (!Number.isSafeInteger(usuarioId) || Number(usuarioId) <= 0) {
    return res.status(StatusCodes.UNAUTHORIZED).json({ erro: 'Não autenticado' });
  }

  const { id } = req.params;
  if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return res.status(StatusCodes.BAD_REQUEST).json({ erro: 'ID de usuário inválido' });
  }
  if (Number(id) !== usuarioId) {
    return res.status(StatusCodes.FORBIDDEN).json({ erro: 'Não é permitido excluir outra conta' });
  }

  try {
    const [usuarioDeletado] = await knex('usuarios')
      .where({ id: usuarioId })
      .del()
      .returning(['id', 'nome_completo', 'email']);
    if (!usuarioDeletado) {
      return res.status(StatusCodes.NOT_FOUND).json({ erro: 'Usuário não encontrado' });
    }
    return res.status(StatusCodes.OK).json({
      id: usuarioDeletado.id,
      nome_completo: usuarioDeletado.nome_completo,
      email: usuarioDeletado.email,
    });
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao deletar usuário' });
  }
}
