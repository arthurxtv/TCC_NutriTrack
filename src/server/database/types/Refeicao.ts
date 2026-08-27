
export interface ItemRefeicao {
  nome: string;
  calorias: number;
  proteinas: number;
  carboidratos: number;
  gorduras: number;
  quantidade_estimada?: string;
}

export interface Refeicao {
  id: number;
  id_usuario: number;
  nomeRefeicao: string;
  criada_em: Date;
  total_calorias: number,
  total_proteinas: number,
  total_carboidratos: number,
  total_gorduras: number,
}

export interface CriarRefeicaoProps {
  id_usuario: number;
  nomeRefeicao: string;
  total_calorias: number;
  total_proteinas: number;
  total_carboidratos: number;
  total_gorduras: number;
  itens: ItemRefeicao[];
}

export interface RefeicaoComItens extends Refeicao {
  itens: ItemRefeicao[];
}