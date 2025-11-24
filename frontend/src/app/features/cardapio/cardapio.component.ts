import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RestauranteService } from '../../core/services/restaurante.service';
import { ItemCardapio } from '../../core/models/restaurante.model';
import { CartService } from '../../core/services/cart.service';
import { CartModalComponent } from '../cart/cart-modal.component';
import { CartUiService } from '../../core/services/cart-ui.service';

@Component({
  selector: 'app-cardapio',
  standalone: true,
  imports: [CommonModule, CartModalComponent],
  templateUrl: './cardapio.component.html',
  styleUrls: ['./cardapio.component.scss']
})
export class CardapioComponent implements OnInit {
  itens: ItemCardapio[] = [];
  categorias: string[] = [];
  carregando = true;

  constructor(private restauranteService: RestauranteService, private cart: CartService, private cartUi: CartUiService) {}

  ngOnInit(): void {
    this.restauranteService.getCardapio().subscribe({
      next: (itens) => {
        this.itens = itens;
        this.categorias = [...new Set(itens.map(i => i.categoria))];
        this.carregando = false;
      },
      error: () => (this.carregando = false)
    });
  }

  adicionarAoCarrinho(item: ItemCardapio) {
    this.cart.addItem(item);
    this.cartUi.open();
  }
}
