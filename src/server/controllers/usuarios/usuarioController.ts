import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import knex from '../../database/config/knex';
import { senhaCriptografada, Usuario_insert, Usuario_update } from '../../database/types/Usuario';

async function create(req: Request, res: Response) {
  try {
    const dados: Usuario_insert = req.body;
    const senhaHash = await senhaCriptografada(dados.senha);
    const [novoUsuario] = await knex('usuarios').insert({ ...dados, senha: senhaHash }).returning('*');
    return res.status(StatusCodes.CREATED).json(novoUsuario);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao criar usuário' });
  }
}

async function readAll(req: Request, res: Response) {
  try {
    const usuarios = await knex('usuarios').select('id', 'nome_completo', 'email');
    console.log('id',req.headers.idUsuario);
    return res.status(StatusCodes.OK).json(usuarios);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao buscar usuários' });
  }
}

async function update(req: Request, res: Response) {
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

async function remove(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const [usuarioDeletado] = await knex('usuarios').where({ id }).del().returning('*');
    return res.status(StatusCodes.OK).json(usuarioDeletado);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ erro: 'Erro ao deletar usuário' });
  }
}

export const UsuarioController = { create, readAll, update, remove };