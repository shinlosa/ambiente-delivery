import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ItemCardapio } from '../models/restaurante.model';

export interface CartItem {
  item: ItemCardapio;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>([]);
  items$ = this.itemsSubject.asObservable();

  get items(): CartItem[] {
    return this.itemsSubject.value;
  }

  addItem(item: ItemCardapio): void {
    const items = [...this.itemsSubject.value];
    const existing = items.find(ci => ci.item.id === item.id);
    if (existing) {
      existing.quantity++;
    } else {
      items.push({ item, quantity: 1 });
    }
    this.itemsSubject.next(items);
  }

  updateQuantity(itemId: number, quantity: number): void {
    const items = this.itemsSubject.value
      .map(ci => ci.item.id === itemId ? { ...ci, quantity } : ci)
      .filter(ci => ci.quantity > 0);
    this.itemsSubject.next(items);
  }

  removeItem(itemId: number): void {
    const items = this.itemsSubject.value.filter(ci => ci.item.id !== itemId);
    this.itemsSubject.next(items);
  }

  clear(): void {
    this.itemsSubject.next([]);
  }

  getTotal(): number {
    return this.itemsSubject.value.reduce((total, ci) => total + (+ci.item.preco) * ci.quantity, 0);
  }
}
