import knex from "../../config/knex";
import { CriarRefeicaoProps } from "../../types/Refeicao";


export async function createRefeicao({id_usuario, nomeRefeicao, itens}: CriarRefeicaoProps) {
  try {
    return await knex.transaction(async (trx) => {
      const [dadosNewRefeicao] = await trx('refeicao').insert({id_usuario,nomeRefeicao}).returning("*");

      const itensComRefeicaoId = itens.map((item) => ({
        refeicao_id: dadosNewRefeicao.id,
        ...item,
      }));

      const itensNewRefeicao = await trx('itensRefeicao').insert(itensComRefeicaoId).returning("*");

      return {
        ...dadosNewRefeicao,
        itensNewRefeicao
      }
    });
  } catch (error) {
    console.log(error);
    return new Error('Erro ao salvar refeição');
  }
}