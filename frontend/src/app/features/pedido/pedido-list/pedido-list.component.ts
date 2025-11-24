import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PedidoService } from '../../../core/services/pedido.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { Pedido, StatusPedidoLabel, StatusPedidoColor } from '../../../core/models/pedido.model';

@Component({
  selector: 'app-pedido-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './pedido-list.component.html',
  styleUrls: ['./pedido-list.component.scss']
})
export class PedidoListComponent implements OnInit {
  pedidos: Pedido[] = [];
  pedidosOcultos: Set<number> = new Set();
  carregando: boolean = true;
  private readonly STORAGE_KEY = 'pedidos_ocultos';

  constructor(
    private pedidoService: PedidoService,
    private auth: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
    // Carregar pedidos ocultos do localStorage
    const ocultos = localStorage.getItem(this.STORAGE_KEY);
    if (ocultos) {
      this.pedidosOcultos = new Set(JSON.parse(ocultos));
    }
  }

  ngOnInit(): void {
    this.carregarPedidos();
  }

  carregarPedidos(): void {
    if (!this.auth.user?.cliente_id) {
      this.carregando = false;
      return;
    }
    
    this.carregando = true;
    this.pedidoService.getPedidosByCliente(this.auth.user.cliente_id).subscribe({
      next: (pedidos) => {
        this.pedidos = pedidos;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
      }
    });
  }

  getStatusLabel(status: string): string {
    return StatusPedidoLabel[status as keyof typeof StatusPedidoLabel] || status;
  }

  getStatusColor(status: string): string {
    return StatusPedidoColor[status as keyof typeof StatusPedidoColor] || 'secondary';
  }

  formatarData(data: Date): string {
    const hoje = new Date();
    const datapedido = new Date(data);
    
    if (datapedido.toDateString() === hoje.toDateString()) {
      return 'Hoje às ' + datapedido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    
    const ontem = new Date(hoje);
    ontem.setDate(ontem.getDate() - 1);
    if (datapedido.toDateString() === ontem.toDateString()) {
      return 'Ontem às ' + datapedido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    
    return datapedido.toLocaleDateString('pt-BR') + ' às ' + datapedido.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  getFormaPagamentoLabel(forma: string | undefined): string {
    if (!forma) return 'Não informado';
    const labels: { [key: string]: string } = {
      'dinheiro': 'Dinheiro',
      'cartao_credito': 'Cartão de Crédito',
      'cartao_debito': 'Cartão de Débito',
      'pix': 'PIX'
    };
    return labels[forma] || forma;
  }

  isPedidoVisivel(pedido: Pedido): boolean {
    return !this.pedidosOcultos.has(pedido.id);
  }

  ocultarPedido(pedidoId: number): void {
    this.pedidosOcultos.add(pedidoId);
    // Salvar no localStorage
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(Array.from(this.pedidosOcultos)));
  }

  repetirPedido(pedido: Pedido): void {
    // Limpar carrinho atual
    this.cartService.clear();
    
    // Adicionar itens do pedido ao carrinho
    pedido.itens.forEach(item => {
      // Garantir que temos um ID válido
      const itemId = item.itemCardapioId || item.itemId || item.id;
      
      if (!itemId) return;
      
      // Criar objeto ItemCardapio a partir do item do pedido
      const itemCardapio = {
        id: itemId,
        nome: item.nome || item.descricao,
        preco: item.preco,
        descricao: item.descricao,
        categoria: '',
        imagemUrl: '',
        ativo: true
      };
      
      // Adicionar a quantidade correta
      for (let i = 0; i < item.quantidade; i++) {
        this.cartService.addItem(itemCardapio);
      }
    });
    
    // Redirecionar para o cardápio
    this.router.navigate(['/cardapio']);
  }
}
