import knex from "../../config/knex";
import { RefeicaoComItens } from "../../types/Refeicao";

export async function buscarRefeicoes(
  id_usuario: number,
): Promise<RefeicaoComItens[] | Error> {
  try {
    const refeicoes = await knex("refeicao")
      .where({ id_usuario })
      .select(
        "id",
        "nomeRefeicao",
        "criada_em",
        "total_calorias",
        "total_proteinas",
        "total_carboidratos",
        "total_gorduras",
      )
      .orderBy("criada_em", "desc");

    const idRef = refeicoes.map((refeicao) => refeicao.id);

    const refeicaoItens = await knex("itensRefeicao").whereIn(
      "refeicao_id",
      idRef,
    );

    const itensHistorico = refeicoes.map((refeicao) => {
      const itensDaRefeicao = refeicaoItens.filter(
        (item) => item.refeicao_id === refeicao.id,
      );
      return {
        ...refeicao,
        itens: itensDaRefeicao,
      };
    });

    if (itensHistorico) {
      return itensHistorico;
    }

    return new Error("Erro ao mostrar o histórico de refeições");
  } catch (error) {
    console.log(error);
    return new Error("Erro ao mostrar o histórico de refeições");
  }
}
