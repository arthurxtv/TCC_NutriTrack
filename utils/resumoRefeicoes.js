export function numero(valor) {
  const n = Number(valor);
  return Number.isFinite(n) ? n : 0;
}

export function percentual(atual, meta) {
  return meta > 0
    ? Math.max(0, Math.min(100, Math.round((atual / meta) * 100)))
    : 0;
}

export function resumoDoDia(refeicoes, hoje = new Date()) {
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const fim = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
  const refeicoesDeHoje = refeicoes
    .filter((r) => {
      const data = new Date(r.criada_em);
      return data >= inicio && data < fim;
    })
    .sort((a, b) => new Date(a.criada_em) - new Date(b.criada_em));
  const totais = refeicoesDeHoje.reduce(
    (total, r) => ({
      caloriasAtuais: total.caloriasAtuais + numero(r.total_calorias),
      proteinasAtuais: total.proteinasAtuais + numero(r.total_proteinas),
      carboidratosAtuais:
        total.carboidratosAtuais + numero(r.total_carboidratos),
      gordurasAtuais: total.gordurasAtuais + numero(r.total_gorduras),
    }),
    {
      caloriasAtuais: 0,
      proteinasAtuais: 0,
      carboidratosAtuais: 0,
      gordurasAtuais: 0,
    },
  );
  return {
    ...Object.fromEntries(
      Object.entries(totais).map(([k, v]) => [k, Math.round(v)]),
    ),
    refeicoesDeHoje,
  };
}
