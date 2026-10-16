export const SEXOS = [
  { valor: 'masculino', rotulo: 'Masculino' },
  { valor: 'feminino', rotulo: 'Feminino' },
];

export const NIVEIS_ATIVIDADE = [
  { valor: 'sedentario', rotulo: 'Sedentário', descricao: 'Pouco ou nenhum exercício' },
  { valor: 'levemente_ativo', rotulo: 'Levemente ativo', descricao: 'Exercício leve 1 a 3 dias por semana' },
  { valor: 'moderadamente_ativo', rotulo: 'Moderadamente ativo', descricao: 'Exercício moderado 3 a 5 dias por semana' },
  { valor: 'muito_ativo', rotulo: 'Muito ativo', descricao: 'Exercício intenso 6 a 7 dias por semana' },
  { valor: 'extremamente_ativo', rotulo: 'Extremamente ativo', descricao: 'Exercício muito intenso ou trabalho físico' },
];

export const OBJETIVOS = [
  { valor: 'perder_peso', rotulo: 'Perder peso', icone: 'arrow-down' },
  { valor: 'manter_peso', rotulo: 'Manter peso', icone: 'minus' },
  { valor: 'ganhar_massa', rotulo: 'Ganhar massa', icone: 'arrow-up' },
];

export const MACROS_POR_OBJETIVO = {
  perder_peso: { proteinas: 35, carboidratos: 35, gorduras: 30 },
  manter_peso: { proteinas: 30, carboidratos: 40, gorduras: 30 },
  ganhar_massa: { proteinas: 30, carboidratos: 45, gorduras: 25 },
};

export function calcularMacrosEmGramas(objetivo, calorias) {
  const distribuicao = MACROS_POR_OBJETIVO[objetivo] || MACROS_POR_OBJETIVO.manter_peso;
  return {
    proteina: Math.round((calorias * (distribuicao.proteinas / 100)) / 4),
    carboidrato: Math.round((calorias * (distribuicao.carboidratos / 100)) / 4),
    gordura: Math.round((calorias * (distribuicao.gorduras / 100)) / 9),
  };
}
