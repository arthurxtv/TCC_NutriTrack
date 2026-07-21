import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("usuarios", (table)=>{
    table.increments("id").primary();
    table.string("Nome Completo").notNullable();
    table.string("Email").unique().notNullable();
    table.string("Senha").notNullable();
    table.timestamp("Criado em ", true).defaultTo(knex.fn.now());
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("usuarios");
}

