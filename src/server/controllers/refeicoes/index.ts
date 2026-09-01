import * as analisar from './analisarRefeicao';
import * as listar from './listarRefeicoes';

export const RefeicoesController = {
  ...analisar,
  ...listar
};