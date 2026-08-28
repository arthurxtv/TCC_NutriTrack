import knex from "../../config/knex";
import { PushToken } from "../../types/PushToken";

export async function getTokensByUsuario(usuario_id: number): Promise<PushToken[] | Error> {
  try {
    const tokens = await knex("push_tokens").where({ usuario_id }).select("*");
    return tokens;
  } catch (error) {
    console.log(error);
    return new Error("Erro ao buscar tokens do usuário");
  }
}