import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Guard para rotas que só devem ser acessadas por usuários NÃO autenticados (login)
 * Se o usuário já estiver logado, redireciona para a área apropriada
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    return true;
  }

  // Se já está logado, redireciona para a área apropriada
  if (auth.isAdmin()) {
    router.navigate(['/admin']);
  } else {
    router.navigate(['/cardapio']);
  }
  
  return false;
};
