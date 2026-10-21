export class HidratacaoIndisponivelError extends Error {
  readonly code = 'HIDRATACAO_NAO_CONFIGURADA';
  constructor() {
    super('A atualização de hidratação ainda não foi aplicada ao banco de dados.');
  }
}

export function erroSchemaHidratacao(erro: unknown): boolean {
  if (!erro || typeof erro !== 'object') return false;
  const banco = erro as { code?: string; message?: string; column?: string; table?: string };
  return (banco.code === '42703' && (banco.column === 'meta_agua_ml'
      || /(?:column|coluna) ["']?meta_agua_ml["']? (?:does not exist|não existe)/i.test(banco.message || '')))
    || (banco.code === '42P01' && (banco.table === 'registros_agua'
      || /(?:relation|relação) ["']?(?:public\.)?registros_agua["']? (?:does not exist|não existe)/i.test(banco.message || '')));
}

export function erroHidratacaoIndisponivel(erro: unknown): erro is HidratacaoIndisponivelError {
  return erro instanceof HidratacaoIndisponivelError;
}
