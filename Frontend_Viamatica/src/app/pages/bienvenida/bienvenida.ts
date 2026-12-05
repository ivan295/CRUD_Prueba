import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { MenuPrincipal } from '../../shared/menu-principal/menu-principal';

interface UsuarioSesion {
  id: number;
  username: string;
  email: string;
  status: string;
  roles: string[];
  opciones: string[];
}

@Component({
  selector: 'app-bienvenida',
  standalone: true,
  imports: [RouterLink,MenuPrincipal],
  templateUrl: './bienvenida.html',
  styleUrl: './bienvenida.css',
})
export class Bienvenida {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  mensaje = '';
  cargando = false;
  usuario = this.cargarUsuario();

  private cargarUsuario(): UsuarioSesion | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    const datos = sessionStorage.getItem('usuario');

    if (!datos) {
      return null;
    }

    try {
      return JSON.parse(datos) as UsuarioSesion;
    } catch {
      return null;
    }
  }

  cerrarSesion(): void {
    this.mensaje = '';
    this.cargando = true;

    this.authService.logout().subscribe({
      next: () => {
        this.cargando = false;
        void this.router.navigateByUrl('/login');
      },
      error: () => {
        this.cargando = false;
        this.mensaje = 'No se pudo cerrar la sesión. Inténtalo nuevamente.';
      },
    });
  }
}