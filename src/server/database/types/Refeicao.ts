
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
}

export interface CriarRefeicaoProps {
  id_usuario: Number;
  nomeRefeicao: string;
  itens: ItemRefeicao[]
}