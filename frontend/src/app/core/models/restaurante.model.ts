export interface Restaurante {
  id: number;
  nome: string;
  categoria: string;
  avaliacao: number;
  tempoEntrega: string;
  taxaEntrega: number;
  imagemUrl: string;
  descricao: string;
  endereco: string;
  aberto: boolean;
}

export interface ItemCardapio {
  id: number;
  nome: string;
  descricao: string;
  preco: number | string;
  imagem_url?: string;
  imagemUrl?: string;
  categoria: string;
  ativo?: boolean;
}
