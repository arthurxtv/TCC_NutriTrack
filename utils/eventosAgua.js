const ouvintes = new Set();

export function observarAlteracoesAgua(ouvinte) {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

export function notificarAlteracaoAgua(origem) {
  for (const ouvinte of ouvintes) ouvinte(origem);
}
