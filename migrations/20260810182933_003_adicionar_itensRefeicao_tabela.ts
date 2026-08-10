import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("itensRefeicao", (table)=>{
    table.increments("id").primary();
    table.integer("refeicao_id").notNullable().references("id").inTable("refeicao").onDelete("CASCADE");
    table.string("nome").notNullable();
    table.decimal("calorias", 8, 2);
    table.decimal("proteinas", 8, 2);
    table.decimal("carboidratos", 8, 2);
    table.decimal("gorduras", 8, 2);
    table.string("quantidade_estimada");
  });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("itensRefeicao");
}

