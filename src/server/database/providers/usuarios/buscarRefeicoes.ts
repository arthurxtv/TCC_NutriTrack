import knex from "../../config/knex";
import { Refeicao } from "../../types/Refeicao";

export async function buscarRefeicoes(id_usuario: number): Promise<Refeicao[] | Error> {
  try {
    const refeicoes = await knex("refeicao").where({ id_usuario }).select("nomeRefeicao", "criada_em", "total_calorias", "total_proteinas", "total_carboidratos", "total_gorduras").orderBy("criada_em", "desc");

    if (refeicoes) {
      return refeicoes
    }

    return new Error('Erro ao mostrar o histórico de refições');
  } catch (error) {
    console.log(error);
    return new Error('Erro ao mostrar o histórico de refições');
  }
}