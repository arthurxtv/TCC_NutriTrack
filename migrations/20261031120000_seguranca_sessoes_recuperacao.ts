import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable('usuarios', (table) => {
    table.integer('auth_version').notNullable().defaultTo(0);
  });
  await knex.schema.createTable('tokens_recuperacao_senha', (table) => {
    table.string('token_hash', 64).primary();
    table.integer('id_usuario').notNullable().unique()
      .references('id').inTable('usuarios').onDelete('CASCADE');
    table.timestamp('expira_em', { useTz: true }).notNullable();
  });
  await knex.schema.raw('ALTER TABLE ?? ENABLE ROW LEVEL SECURITY', ['tokens_recuperacao_senha']);
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable('tokens_recuperacao_senha');
  await knex.schema.alterTable('usuarios', (table) => { table.dropColumn('auth_version'); });
}
