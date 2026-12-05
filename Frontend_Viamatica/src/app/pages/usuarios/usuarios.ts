import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MenuPrincipal } from '../../shared/menu-principal/menu-principal';
import { UsuarioApi, UsuariosService } from '../../services/usuarios';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [MenuPrincipal,RouterLink],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class Usuarios implements OnInit {
  private readonly usuariosService = inject(UsuariosService);

  usuarios = signal<UsuarioApi[]>([]);
  cargando = signal(true);
  error = signal('');
  busqueda = signal('');
  mensaje = signal('');
  idActualizandoEstado = signal<number | null>(null);

  usuariosFiltrados = computed(() => {
    const criterio = this.normalizar(this.busqueda());

    if (!criterio) {
      return this.usuarios();
    }

    return this.usuarios().filter((usuario) => {
      const campos = [
        usuario.persona.identificacion,
        usuario.persona.nombres,
        usuario.persona.apellidos,
        usuario.username,
        usuario.email,
        usuario.status,
      ];

      return campos.some((campo) =>
        this.normalizar(campo ?? '').includes(criterio),
      );
    });
  });

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  filtrar(event: Event): void {
    const valor = (event.target as HTMLInputElement).value;
    this.busqueda.set(valor);
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.error.set('');

    this.usuariosService.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        this.error.set(
          error.status === 401
            ? 'La sesión no es válida. Inicia sesión nuevamente.'
            : 'No se pudo cargar la lista de usuarios.',
        );
      },
    });
  }

  private normalizar(valor: string): string {
    return valor
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  cambiarEstado(usuario: UsuarioApi): void {
    const nuevoEstado = usuario.status === 'blocked' ? 'active' : 'blocked';
    const accion = nuevoEstado === 'blocked' ? 'bloquear' : 'activar';

    if (!window.confirm(`¿Deseas ${accion} a ${usuario.username}?`)) {
      return;
    }

    this.mensaje.set('');
    this.idActualizandoEstado.set(usuario.id);

    this.usuariosService.actualizarEstado(usuario.id, nuevoEstado).subscribe({
      next: (respuesta) => {
        this.mensaje.set(respuesta.message);
        this.idActualizandoEstado.set(null);
        this.cargarUsuarios();
      },
      error: (respuesta) => {
        this.error.set(
          respuesta.error?.message ?? 'No se pudo cambiar el estado.',
        );
        this.idActualizandoEstado.set(null);
      },
    });
  }
}