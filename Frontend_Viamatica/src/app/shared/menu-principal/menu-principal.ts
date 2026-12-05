import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth';

interface UsuarioMenu {
  opciones?: string[];
}

interface OpcionMenu {
  permiso: string;
  etiqueta: string;
  ruta: string;
}

@Component({
  selector: 'app-menu-principal',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './menu-principal.html',
  styleUrl: './menu-principal.css',
})
export class MenuPrincipal {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  cargando = signal(false);
  error = signal('');

  private readonly usuario = signal(this.leerUsuario());

  private readonly opcionesDisponibles: OpcionMenu[] = [
    { permiso: 'ver_bienvenida', etiqueta: 'Inicio', ruta: '/bienvenida' },
    { permiso: 'ver_dashboard', etiqueta: 'Dashboard', ruta: '/dashboard' },
    { permiso: 'gestionar_usuarios', etiqueta: 'Mantenimiento de usuarios', ruta: '/usuarios'},
    { permiso: 'cargar_usuarios', etiqueta: 'Carga masiva', ruta: '/usuarios/importar' },
  ];

  enlaces = computed(() => {
    const permisos = this.usuario()?.opciones ?? [];
    return this.opcionesDisponibles.filter((opcion) =>
      permisos.includes(opcion.permiso),
    );
  });

  private leerUsuario(): UsuarioMenu | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    const datos = sessionStorage.getItem('usuario');

    if (!datos) {
      return null;
    }

    try {
      return JSON.parse(datos) as UsuarioMenu;
    } catch {
      return null;
    }
  }

  cerrarSesion(): void {
    this.error.set('');
    this.cargando.set(true);

    this.authService.logout().subscribe({
      next: () => {
        this.cargando.set(false);
        void this.router.navigateByUrl('/login');
      },
      error: () => {
        this.cargando.set(false);
        this.error.set('No se pudo cerrar la sesión. Inténtalo nuevamente.');
      },
    });
  }
}