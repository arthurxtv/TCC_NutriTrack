import knex from '../../config/knex';

export async function somarCaloriasDoDia(id_usuario: number): Promise<number> {
  const hoje = new Date();
  const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const fimDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);

  const resultado = await knex('refeicao')
    .where({ id_usuario })
    .andWhere('criada_em', '>=', inicioDia)
    .andWhere('criada_em', '<', fimDia)
    .sum('total_calorias as total')
    .first();

  return Number(resultado?.total) || 0;
}