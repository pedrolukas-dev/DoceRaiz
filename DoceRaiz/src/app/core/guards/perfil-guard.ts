import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
import { PerfilUsuario } from '../auth/auth.models';

export const perfilGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const perfil = route.data['perfil'] as PerfilUsuario | undefined;

  if (!auth.autenticado()) {
    return router.createUrlTree(['/login']);
  }

  if (!perfil) {
    return true;
  }

  if (auth.possuiPerfil(perfil)) {
    return true;
  }

  return router.createUrlTree([auth.possuiPerfil('ADMIN') ? '/admin/dashboard' : '/cliente/dashboard']);
};
