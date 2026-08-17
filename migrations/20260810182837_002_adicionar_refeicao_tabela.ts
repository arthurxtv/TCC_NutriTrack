import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("refeicao", (table)=>{
    table.increments("id").primary();
    table.integer("id_usuario").notNullable().references("id").inTable("usuarios").onDelete("CASCADE");
    table.string("nomeRefeicao").notNullable().checkLength('>', 3);
    table.timestamp("criada_em").defaultTo(knex.fn.now());
  });
}


export async function down(knex: Knex): Promise<void> {
    await knex.schema.dropTableIfExists("refeicao");
}