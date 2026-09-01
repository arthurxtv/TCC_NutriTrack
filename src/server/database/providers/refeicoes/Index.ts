import * as create from "../refeicoes/Create";
import * as buscar from "../refeicoes/buscarRefeicoes";

export const RefeicoesProvider = {
  ...create,
  ...buscar
}