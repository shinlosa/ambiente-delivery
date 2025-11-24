import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    router.navigate(['/admin/login']);
    return false;
  }

  if (auth.isAdmin()) return true;

  // Se está logado mas não é admin, redireciona para cardápio
  router.navigate(['/cardapio']);
  return false;
};
