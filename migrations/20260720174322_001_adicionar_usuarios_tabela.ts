import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("usuarios", (table)=>{
    table.increments("id").primary();
    table.string("nome_completo").notNullable().checkLength('>', 3);
    table.string("email").unique().notNullable().checkLength('>', 5);
    table.string("senha").notNullable().checkLength('>', 6);
    table.string("sexo").nullable();
    table.date("data_de_nascimento").nullable();
    table.integer("altura").nullable();
    table.integer("peso").nullable();
    table.string("nivel_de_atividade").nullable();
    table.string("objetivo_principal").nullable();
    table.integer("meta_calorica").nullable();
    table.boolean("perfil_completo").notNullable().defaultTo(false);
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("usuarios");
}

