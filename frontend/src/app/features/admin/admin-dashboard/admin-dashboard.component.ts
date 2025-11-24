import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PedidoService } from '../../../core/services/pedido.service';
import { ClienteService } from '../../../core/services/cliente.service';
import { Pedido, StatusPedidoLabel, StatusPedidoColor, StatusPedido } from '../../../core/models/pedido.model';
import { Cliente } from '../../../core/models/cliente.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  pedidos: Pedido[] = [];
  clientes: Cliente[] = [];
  
  // Estatísticas
  totalPedidos: number = 0;
  pedidosHoje: number = 0;
  totalClientes: number = 0;
  receitaTotal: number = 0;
  ticketMedio: number = 0;
  
  carregando: boolean = true;
  abaSelecionada: 'pedidos' | 'clientes' = 'pedidos';

  constructor(
    private pedidoService: PedidoService,
    private clienteService: ClienteService
  ) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;

    // Carregar pedidos
    this.pedidoService.getPedidos().subscribe({
      next: (pedidos) => {
        this.pedidos = pedidos || [];
        this.totalPedidos = this.pedidos.length;
        
        const pedidosEntregues = this.pedidos.filter(p => p.status === 'entregue');
        this.receitaTotal = pedidosEntregues.reduce((total, p) => total + p.total, 0);
        this.ticketMedio = pedidosEntregues.length > 0 ? this.receitaTotal / pedidosEntregues.length : 0;
        
        const hoje = new Date().toDateString();
        this.pedidosHoje = this.pedidos.filter(p => 
          new Date(p.dataPedido).toDateString() === hoje
        ).length;
      },
      error: () => {
        this.pedidos = [];
      }
    });

    // Carregar clientes
    this.clienteService.getClientes().subscribe({
      next: (clientes) => {
        this.clientes = clientes || [];
        this.totalClientes = this.clientes.length;
        this.carregando = false;
      },
      error: () => {
        this.clientes = [];
        this.carregando = false;
      }
    });
  }

  selecionarAba(aba: 'pedidos' | 'clientes'): void {
    this.abaSelecionada = aba;
  }

  getStatusLabel(status: string): string {
    return StatusPedidoLabel[status as keyof typeof StatusPedidoLabel] || status;
  }

  getStatusColor(status: string): string {
    return StatusPedidoColor[status as keyof typeof StatusPedidoColor] || 'secondary';
  }

  getStatusDisponiveis(statusAtual: StatusPedido): StatusPedido[] {
    if (statusAtual === 'cancelado' || statusAtual === 'entregue') {
      return [];
    }
    
    const todosStatus: StatusPedido[] = ['pendente', 'em_preparo', 'a_caminho', 'entregue'];
    const indexAtual = todosStatus.indexOf(statusAtual);
    
    // Retorna status atual e próximos
    return todosStatus.slice(indexAtual + 1);
  }

  atualizarStatusPedido(pedidoId: number, novoStatus: StatusPedido): void {
    this.pedidoService.atualizarStatus(pedidoId, novoStatus).subscribe({
      next: () => {
        const pedido = this.pedidos.find(p => p.id === pedidoId);
        if (pedido) {
          pedido.status = novoStatus;
        }
      }
    });
  }

  formatarData(data: Date): string {
    const dataPedido = new Date(data);
    return dataPedido.toLocaleDateString('pt-BR') + ' ' + dataPedido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  cancelarPedido(pedidoId: number): void {
    if (confirm('Tem certeza que deseja cancelar este pedido?')) {
      this.atualizarStatusPedido(pedidoId, 'cancelado');
    }
  }
}
