import knex from '../../config/knex';
import { senhaCriptografada } from '../../types/Usuario';

export async function update(id: Number, senhaNova: string): Promise<String | Error> {
  try {
    const senhaHash = await senhaCriptografada(senhaNova);
    await knex('usuarios').where({id}).update({senha:senhaHash});
    return "Senha atualizada com sucesso";

  } catch (error) {
    console.error(error);
    return new Error ("Erro ao atualizar senha");
  }
}