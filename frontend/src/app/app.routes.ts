import { Routes } from '@angular/router';
import { clientGuard } from './core/guards/client.guard';
import { adminGuard } from './core/guards/admin.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'cardapio',
    loadComponent: () => import('./features/cardapio/cardapio.component').then(m => m.CardapioComponent),
    canActivate: [clientGuard]
  },
  {
    path: 'meus-pedidos',
    loadComponent: () => import('./features/pedido/pedido-list/pedido-list.component').then(m => m.PedidoListComponent),
    canActivate: [clientGuard]
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'registro',
    loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'admin/login',
    loadComponent: () => import('./features/auth/admin-login/admin-login.component').then(m => m.AdminLoginComponent),
    canActivate: [guestGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [adminGuard]
  }
];
