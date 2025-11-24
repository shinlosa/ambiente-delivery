import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { CartUiService } from '../../services/cart-ui.service';
import { CartService } from '../../services/cart.service';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss']
})
export class NavbarComponent {
  isMenuCollapsed = true;
  cartItemCount$ = this.cart.items$.pipe(map(items => items.reduce((sum, ci) => sum + ci.quantity, 0)));

  constructor(public auth: AuthService, private router: Router, public cartUi: CartUiService, private cart: CartService) {}

  toggleMenu() {
    this.isMenuCollapsed = !this.isMenuCollapsed;
  }

  logout() {
    this.auth.logout();
    this.isMenuCollapsed = true;
    this.router.navigate(['/login']);
  }
}
