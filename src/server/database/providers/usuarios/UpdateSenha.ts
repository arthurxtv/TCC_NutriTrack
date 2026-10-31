import knex from '../../config/knex';
import { senhaCriptografada } from '../../types/Usuario';

export async function update(id: number, senhaNova: string): Promise<string | Error> {
  try {
    const senhaHash = await senhaCriptografada(senhaNova);
    await knex.transaction(async (trx) => {
      await trx('usuarios').where({ id }).forUpdate().first('id');
      await trx('usuarios').where({ id }).update({ senha: senhaHash, auth_version: trx.raw('?? + 1', ['auth_version']) });
      await trx('tokens_recuperacao_senha').where({ id_usuario: id }).delete();
    });
    return "Senha atualizada com sucesso";

  } catch (error) {
    console.error(error);
    return new Error ("Erro ao atualizar senha");
  }
}
