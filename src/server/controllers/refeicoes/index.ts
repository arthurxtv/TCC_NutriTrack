import * as analisar from './analisarRefeicao';
import * as registrar from './registrarRefeicao';
import * as listar from './listarRefeicoes';

export const RefeicoesController = {
  ...analisar,
  ...registrar,
  ...listar
};