import knex from "../../config/knex";
import { CriarPushTokenProps, PushToken } from "../../types/PushToken";

export async function createPushToken({ usuario_id, token }: CriarPushTokenProps): Promise<PushToken | Error> {
  try {
    const [tokenExistente] = await knex("push_tokens").where({ token }).select("*");

    if (tokenExistente) {
      const [tokenAtualizado] = await knex("push_tokens")
        .where({ token })
        .update({ usuario_id })
        .returning("*");
      return tokenAtualizado;
    }

    const [novoToken] = await knex("push_tokens").insert({ usuario_id, token }).returning("*");
    return novoToken;
  } catch (error) {
    console.log(error);
    return new Error("Erro ao salvar token de notificação");
  }
}