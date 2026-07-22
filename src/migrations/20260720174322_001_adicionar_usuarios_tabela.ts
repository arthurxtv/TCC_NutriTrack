import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("usuarios", (table)=>{
    table.increments("id").primary();
    table.string("nome_completo").notNullable().checkLength('>', 3);
    table.string("email").unique().notNullable().checkLength('>', 5);
    table.string("senha").notNullable().checkLength('>', 6);
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("usuarios");
}

