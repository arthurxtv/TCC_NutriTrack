import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("usuarios", (table) => {
    table.decimal("meta_proteina", 8, 2);
    table.decimal("meta_carboidrato", 8, 2);
    table.decimal("meta_gordura", 8, 2);
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("usuarios", (table) => {
    table.dropColumn("meta_proteina");
    table.dropColumn("meta_carboidrato");
    table.dropColumn("meta_gordura");
  });
}