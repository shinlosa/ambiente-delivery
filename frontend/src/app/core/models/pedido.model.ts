export interface Pedido {
  id: number;
  clienteId: number;
  clienteNome: string;
  itens: ItemPedido[];
  status: StatusPedido;
  total: number;
  dataPedido: Date;
  enderecoEntrega: string;
  formaPagamento?: string;
  restauranteId: number;
  restauranteNome: string;
}

export interface ItemPedido {
  id?: number;
  itemId?: number;
  itemCardapioId?: number;
  nome?: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

export type StatusPedido = 
  | 'pendente' 
  | 'em_preparo' 
  | 'a_caminho' 
  | 'entregue' 
  | 'cancelado';

export const StatusPedidoLabel: Record<StatusPedido, string> = {
  pendente: 'Pendente',
  em_preparo: 'Preparando',
  a_caminho: 'A Caminho',
  entregue: 'Entregue',
  cancelado: 'Cancelado'
};

export const StatusPedidoColor: Record<StatusPedido, string> = {
  pendente: 'warning',
  em_preparo: 'primary',
  a_caminho: 'info',
  entregue: 'success',
  cancelado: 'danger'
};
