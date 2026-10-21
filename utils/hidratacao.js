export { calcularHidratacao } from '../src/shared/hidratacao.ts';

const formatoLitros = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 3,
  useGrouping: false,
});

export function formatarLitros(quantidadeMl) {
  const numero = Number(quantidadeMl);
  return formatoLitros.format(Number.isFinite(numero) ? numero / 1000 : 0);
}

// Quantidades são guardadas em ml inteiros, evitando erros de soma em litros.
export function litrosParaMl(texto) {
  const valor = String(texto ?? '').trim();
  if (!/^(?:\d+(?:[.,]\d{0,3})?|[.,]\d{1,3})$/.test(valor)) return null;
  const litros = Number(valor.replace(',', '.'));
  const mililitros = Math.round(litros * 1000);
  return Number.isSafeInteger(mililitros) && mililitros > 0 ? mililitros : null;
}

export function dataLocalAgua(agora = new Date()) {
  const mes = String(agora.getMonth() + 1).padStart(2, '0');
  const dia = String(agora.getDate()).padStart(2, '0');
  return `${agora.getFullYear()}-${mes}-${dia}`;
}
