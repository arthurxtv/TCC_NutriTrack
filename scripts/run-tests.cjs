// Separate processes keep mocks/environment isolated; direct execution preserves real node:test counts.
const { readdirSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const arquivos = readdirSync(path.join(root, 'tests')).filter((nome) => /\.test\.(cjs|mjs)$/.test(nome)).sort();
if (!arquivos.length) throw new Error('Nenhum teste encontrado');
for (const arquivo of arquivos) {
  const resultado = spawnSync(process.execPath, [path.join(root, 'tests', arquivo)], { stdio: 'inherit', cwd: root });
  if (resultado.error) throw resultado.error;
  if (resultado.status !== 0) process.exit(resultado.status ?? 1);
}
