import { inject } from '@angular/core';
import { CanActivateFn, Router,} from '@angular/router';

interface UsuarioConOpciones {
  opciones?: string[];
}

export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);

  if (typeof sessionStorage === 'undefined') {
    return router.createUrlTree(['/login']);
  }

  const token = sessionStorage.getItem('access_token');

  return token
    ? true
    : router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url },
      });
};

export function optionGuard(option: string): CanActivateFn {
  return (_route, state) => {
    const router = inject(Router);

    if (typeof sessionStorage === 'undefined') {
      return router.createUrlTree(['/login']);
    }

    const token = sessionStorage.getItem('access_token');
    const datosUsuario = sessionStorage.getItem('usuario');

    if (!token || !datosUsuario) {
      return router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url },
      });
    }

    try {
      const usuario = JSON.parse(datosUsuario) as UsuarioConOpciones;

      if (usuario.opciones?.includes(option)) {
        return true;
      }

      return router.createUrlTree(['/bienvenida']);
    } catch {
      return router.createUrlTree(['/login']);
    }
  };
}