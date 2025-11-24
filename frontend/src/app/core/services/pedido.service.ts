import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Pedido, StatusPedido, ItemPedido } from '../models/pedido.model';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.api.baseUrl}/api`;

  getPedidos(): Observable<Pedido[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pedidos`).pipe(
      map(pedidos => pedidos.map(p => ({
        ...p,
        dataPedido: new Date(p.created_at || p.dataPedido)
      })))
    );
  }

  getPedidosByCliente(clienteId: number): Observable<Pedido[]> {
    return this.http.get<any[]>(`${this.apiUrl}/pedidos?clienteId=${clienteId}`).pipe(
      map(pedidos => pedidos.map(p => ({
        ...p,
        dataPedido: new Date(p.created_at || p.dataPedido)
      })))
    );
  }

  getPedidoById(id: number): Observable<Pedido | undefined> {
    return this.http.get<any>(`${this.apiUrl}/pedidos/${id}`).pipe(
      map(p => p ? { ...p, dataPedido: new Date(p.created_at || p.dataPedido) } : undefined)
    );
  }

  criarPedido(pedido: Omit<Pedido, 'id' | 'dataPedido' | 'restauranteId' | 'restauranteNome'>): Observable<Pedido> {
    const payload = {
      cliente_id: pedido.clienteId,
      endereco_entrega: pedido.enderecoEntrega,
      forma_pagamento: pedido.formaPagamento,
      status: pedido.status,
      total: pedido.total,
      itens: pedido.itens.map(item => ({
        id_item_cardapio: item.itemCardapioId || item.itemId,
        quantidade: item.quantidade,
        preco_unitario: item.preco,
        descricao: item.nome || item.descricao
      }))
    };
    
    return this.http.post<any>(`${this.apiUrl}/pedidos`, payload).pipe(
      map(p => ({
        ...p,
        dataPedido: new Date(p.created_at || p.dataPedido)
      }))
    );
  }

  atualizarStatus(pedidoId: number, novoStatus: StatusPedido): Observable<Pedido | undefined> {
    return this.http.put<any>(`${this.apiUrl}/pedidos/${pedidoId}/status`, { status: novoStatus }).pipe(
      map(p => p ? { ...p, dataPedido: new Date(p.created_at || p.dataPedido) } : undefined)
    );
  }

  calcularTotal(itens: ItemPedido[]): number {
    return itens.reduce((total, item) => total + (item.preco * item.quantidade), 0);
  }
}
