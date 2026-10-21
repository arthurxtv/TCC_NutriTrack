export type HidratacaoCalculada = {
  idade: number;
  mlPorKg: number;
  minimoMl: number;
};

type DataCalendario = { ano: number; mes: number; dia: number };

function dataCalendarioValida(ano: number, mes: number, dia: number): boolean {
  if (ano < 1 || ano > 9999 || mes < 1 || mes > 12 || dia < 1) return false;
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  const diasPorMes = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return dia <= diasPorMes[mes - 1];
}

function lerDataCalendario(valor: string | Date): DataCalendario | null {
  let ano: number;
  let mes: number;
  let dia: number;
  if (valor instanceof Date) {
    if (!Number.isFinite(valor.getTime())) return null;
    // Datas de nascimento provenientes de DATE/JSON representam um calendário,
    // não um instante a ser convertido para o dia anterior no fuso local.
    ano = valor.getUTCFullYear();
    mes = valor.getUTCMonth() + 1;
    dia = valor.getUTCDate();
  } else if (typeof valor === 'string') {
    const texto = valor.trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})(T.*)?$/.exec(texto);
    const brasileira = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto);
    if (iso) {
      if (iso[4] && !Number.isFinite(Date.parse(texto))) return null;
      ano = Number(iso[1]);
      mes = Number(iso[2]);
      dia = Number(iso[3]);
    } else if (brasileira) {
      ano = Number(brasileira[3]);
      mes = Number(brasileira[2]);
      dia = Number(brasileira[1]);
    } else {
      return null;
    }
  } else {
    return null;
  }
  return dataCalendarioValida(ano, mes, dia) ? { ano, mes, dia } : null;
}

export function normalizarDataNascimento(valor: string | Date): string | null {
  const data = lerDataCalendario(valor);
  if (!data) return null;
  return `${String(data.ano).padStart(4, '0')}-${String(data.mes).padStart(2, '0')}-${String(data.dia).padStart(2, '0')}`;
}

export function calcularHidratacao(
  peso: number | string,
  dataNascimento: string | Date,
  hoje: Date = new Date(),
): HidratacaoCalculada | null {
  // Aceita o separador decimal usado no formulário brasileiro sem transformar
  // texto parcial, milhares, valores exponenciais ou um campo vazio em peso.
  if (typeof peso === 'string' && !/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(peso.trim())) {
    return null;
  }
  if (typeof peso !== 'string' && typeof peso !== 'number') return null;
  const pesoNumerico = typeof peso === 'string' ? Number(peso.trim().replace(',', '.')) : peso;
  if (!Number.isFinite(pesoNumerico) || pesoNumerico <= 0 || pesoNumerico > 500) return null;
  if (!(hoje instanceof Date) || !Number.isFinite(hoje.getTime())) return null;

  const nascimento = lerDataCalendario(dataNascimento);
  if (!nascimento) return null;
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;
  const diaAtual = hoje.getDate();
  let idade = anoAtual - nascimento.ano;
  if (mesAtual < nascimento.mes || (mesAtual === nascimento.mes && diaAtual < nascimento.dia)) {
    idade -= 1;
  }
  if (idade < 0 || idade > 130) return null;

  const mlPorKg = idade <= 17 ? 40 : idade <= 55 ? 35 : idade <= 65 ? 30 : 25;
  const volume = pesoNumerico * mlPorKg;
  // Evita acrescentar 1 ml por ruído de ponto flutuante (ex.: 68,2 × 35).
  const minimoMl = Math.ceil(volume - Number.EPSILON * Math.abs(volume) * 2);
  return { idade, mlPorKg, minimoMl };
}
