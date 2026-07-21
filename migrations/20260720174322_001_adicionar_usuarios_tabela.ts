import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("usuarios", (table)=>{
    table.increments("id").primary();
    table.string("nome_completo").notNullable();
    table.string("email").unique().notNullable();
    table.string("senha").notNullable();
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("usuarios");
}

