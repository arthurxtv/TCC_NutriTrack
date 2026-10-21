import type { Knex } from 'knex';

export async function up(knex: Knex): Promise<void> {
  // O peso original era integer; numeric sem escala preserva pesos fracionários.
  await knex.schema.raw('ALTER TABLE ?? ALTER COLUMN ?? TYPE numeric USING ??::numeric', ['usuarios', 'peso', 'peso']);
  if (!(await knex.schema.hasColumn('usuarios', 'meta_agua_ml'))) {
    await knex.schema.alterTable('usuarios', (table) => {
      table.integer('meta_agua_ml').nullable();
      table.check('meta_agua_ml IS NULL OR meta_agua_ml BETWEEN 1 AND 20000', [], 'usuarios_meta_agua_ml_valida');
    });
  }
  if (!(await knex.schema.hasTable('registros_agua'))) await knex.schema.createTable('registros_agua', (table) => {
    table.increments('id').primary();
    table.integer('id_usuario').unsigned().notNullable()
      .references('id').inTable('usuarios').onDelete('CASCADE');
    table.integer('quantidade_ml').notNullable();
    table.date('data_consumo').notNullable();
    table.string('origem', 10).notNullable();
    table.timestamp('criada_em', { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check('quantidade_ml BETWEEN 1 AND 10000', [], 'registros_agua_quantidade_valida');
    table.check("origem IN ('manual', 'garrafa')", [], 'registros_agua_origem_valida');
    table.index(['id_usuario', 'data_consumo'], 'registros_agua_usuario_data_idx');
  });
  // Sem políticas públicas: o acesso ocorre somente pela conexão privilegiada da API.
  await knex.schema.raw('ALTER TABLE ?? ENABLE ROW LEVEL SECURITY', ['registros_agua']);
}

export async function down(knex: Knex): Promise<void> {
  // Preservar numeric: converter para integer descartaria pesos fracionários.
  await knex.schema.dropTableIfExists('registros_agua');
  await knex.schema.alterTable('usuarios', (table) => { table.dropColumn('meta_agua_ml'); });
}
