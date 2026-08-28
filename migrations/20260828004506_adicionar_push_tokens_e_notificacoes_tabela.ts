import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("push_tokens", (table) => {
    table.increments("id").primary();
    table.integer("usuario_id").notNullable().references("id").inTable("usuarios").onDelete("CASCADE");
    table.string("token").notNullable().unique();
    table.timestamp("criado_em").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("notificacoes", (table) => {
    table.increments("id").primary();
    table.integer("usuario_id").notNullable().references("id").inTable("usuarios").onDelete("CASCADE");
    table.string("titulo").notNullable();
    table.string("mensagem").notNullable();
    table.string("tipo").notNullable();
    table.boolean("lida").notNullable().defaultTo(false);
    table.timestamp("criada_em").defaultTo(knex.fn.now());
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("notificacoes");
  await knex.schema.dropTableIfExists("push_tokens");
}