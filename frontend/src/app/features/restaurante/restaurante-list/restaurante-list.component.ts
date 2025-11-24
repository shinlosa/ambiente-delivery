import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RestauranteService } from '../../../core/services/restaurante.service';
import { Restaurante } from '../../../core/models/restaurante.model';

@Component({
  selector: 'app-restaurante-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './restaurante-list.component.html',
  styleUrls: ['./restaurante-list.component.scss']
})
export class RestauranteListComponent implements OnInit {
  restaurantes: Restaurante[] = [];
  restaurantesFiltrados: Restaurante[] = [];
  categorias: string[] = [];
  categoriaSelecionada: string = '';
  termoBusca: string = '';
  carregando: boolean = true;

  constructor(private restauranteService: RestauranteService) {}

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    
    this.restauranteService.getRestaurantes().subscribe({
      next: (restaurantes) => {
        this.restaurantes = restaurantes;
        this.restaurantesFiltrados = restaurantes;
        this.carregando = false;
      },
      error: () => {
        this.carregando = false;
      }
    });

    this.restauranteService.getCategorias().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
      }
    });
  }

  filtrarPorCategoria(categoria: string): void {
    this.categoriaSelecionada = categoria;
    this.aplicarFiltros();
  }

  buscar(): void {
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    let resultado = [...this.restaurantes];

    // Filtro por categoria
    if (this.categoriaSelecionada) {
      resultado = resultado.filter(r => r.categoria === this.categoriaSelecionada);
    }

    // Filtro por busca
    if (this.termoBusca) {
      const termo = this.termoBusca.toLowerCase();
      resultado = resultado.filter(r => 
        r.nome.toLowerCase().includes(termo) ||
        r.categoria.toLowerCase().includes(termo) ||
        r.descricao?.toLowerCase().includes(termo)
      );
    }

    this.restaurantesFiltrados = resultado;
  }

  limparFiltros(): void {
    this.categoriaSelecionada = '';
    this.termoBusca = '';
    this.restaurantesFiltrados = this.restaurantes;
  }

  getStarArray(avaliacao: number): boolean[] {
    const stars: boolean[] = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= Math.round(avaliacao));
    }
    return stars;
  }
}
