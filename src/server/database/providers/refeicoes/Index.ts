import * as create from "../refeicoes/Create";
import * as buscar from "../refeicoes/buscarRefeicoes";
import * as somarCalorias from "../refeicoes/somarCaloriasDoDia";

export const RefeicoesProvider = {
  ...create,
  ...buscar,
  ...somarCalorias
}