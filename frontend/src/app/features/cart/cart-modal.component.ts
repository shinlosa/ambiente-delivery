import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { PedidoService } from '../../core/services/pedido.service';
import { AuthService } from '../../core/services/auth.service';
import { CartUiService } from '../../core/services/cart-ui.service';

@Component({
  selector: 'app-cart-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart-modal.component.html',
  styleUrls: ['./cart-modal.component.scss']
})
export class CartModalComponent implements OnInit {
  etapa: 'carrinho' | 'confirmacao' = 'carrinho';
  enderecoEntrega = '';
  formaPagamento = 'dinheiro';
  
  constructor(
    public cart: CartService,
    private pedidoService: PedidoService,
    private auth: AuthService,
    public cartUi: CartUiService
  ) {}

  ngOnInit() {
    // Usar endereço que já vem no auth.user (evita query extra)
    if (this.auth.user?.endereco) {
      this.enderecoEntrega = this.auth.user.endereco;
    }
  }

  close(): void {
    this.etapa = 'carrinho';
    this.cartUi.close();
  }

  avancarParaConfirmacao(): void {
    if (this.cart.items.length === 0) return;
    this.etapa = 'confirmacao';
  }

  voltarParaCarrinho(): void {
    this.etapa = 'carrinho';
  }

  incrementar(id: number) {
    const item = this.cart.items.find(ci => ci.item.id === id);
    if (item) {
      this.cart.updateQuantity(id, item.quantity + 1);
    }
  }

  decrementar(id: number) {
    const item = this.cart.items.find(ci => ci.item.id === id);
    if (item) {
      this.cart.updateQuantity(id, item.quantity - 1);
    }
  }

  remover(id: number) {
    this.cart.removeItem(id);
  }

  confirmarPedido() {
    if (!this.auth.user?.cliente_id || this.cart.items.length === 0 || !this.enderecoEntrega) return;

    const itens = this.cart.items.map(ci => ({
      itemCardapioId: ci.item.id,
      descricao: ci.item.nome,
      quantidade: ci.quantity,
      preco: +ci.item.preco,
      nome: ci.item.nome
    }));

    const novoPedido = {
      clienteId: this.auth.user.cliente_id,
      clienteNome: this.auth.user.name,
      itens,
      status: 'pendente' as const,
      total: this.cart.getTotal(),
      enderecoEntrega: this.enderecoEntrega,
      formaPagamento: this.formaPagamento
    };

    this.pedidoService.criarPedido(novoPedido).subscribe({
      next: (p) => {
        alert(`Pedido #${p.id} criado com sucesso!`);
        this.cart.clear();
        this.etapa = 'carrinho';
        this.formaPagamento = 'dinheiro';
        this.close();
      },
      error: (err) => {
        const errorMsg = err.error?.error || err.message || 'Erro ao criar pedido';
        alert(`Erro: ${errorMsg}`);
      }
    });
  }
}
