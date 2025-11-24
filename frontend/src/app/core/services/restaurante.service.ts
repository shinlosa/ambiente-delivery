import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Restaurante, ItemCardapio } from '../models/restaurante.model';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class RestauranteService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.api.baseUrl}/api`;

  getRestaurante(): Observable<Restaurante> {
    return this.http.get<Restaurante>(`${this.apiUrl}/restaurante`);
  }

  /**
   * Retorna lista de restaurantes (no momento apenas 1)
   */
  getRestaurantes(): Observable<Restaurante[]> {
    return this.http.get<Restaurante>(`${this.apiUrl}/restaurante`).pipe(
      map(r => [r])
    );
  }

  /**
   * Retorna o cardápio completo do restaurante
   */
  getCardapio(): Observable<ItemCardapio[]> {
    return this.http.get<ItemCardapio[]>(`${this.apiUrl}/cardapio`);
  }

  /**
   * Retorna as categorias disponíveis no cardápio
   */
  getCategorias(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/cardapio/categorias`);
  }

  /**
   * Busca itens do cardápio por termo
   */
  buscarItens(termo: string): Observable<ItemCardapio[]> {
    return this.http.get<ItemCardapio[]>(`${this.apiUrl}/cardapio?nome=${termo}`);
  }

  /**
   * Filtra itens por categoria
   */
  filtrarPorCategoria(categoria: string): Observable<ItemCardapio[]> {
    if (!categoria) {
      return this.getCardapio();
    }
    return this.http.get<ItemCardapio[]>(`${this.apiUrl}/cardapio?categoria=${categoria}`);
  }
}
