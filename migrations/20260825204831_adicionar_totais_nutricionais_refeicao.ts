import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("refeicao", (table) => {
    table.decimal("total_calorias", 8, 2).notNullable();
    table.decimal("total_proteinas", 8, 2).notNullable();
    table.decimal("total_carboidratos", 8, 2).notNullable();
    table.decimal("total_gorduras", 8, 2).notNullable();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("refeicao", (table) => {
    table.dropColumn("total_calorias");
    table.dropColumn("total_proteinas");
    table.dropColumn("total_carboidratos");
    table.dropColumn("total_gorduras");
  });
}