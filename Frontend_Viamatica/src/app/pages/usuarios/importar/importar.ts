import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuPrincipal } from '../../../shared/menu-principal/menu-principal';
import { ResultadoImportacion, UsuariosService } from '../../../services/usuarios';

@Component({
  selector: 'app-importar',
  standalone: true,
  imports: [RouterLink, MenuPrincipal],
  templateUrl: './importar.html',
  styleUrl: './importar.css',
})
export class Importar {
  private readonly usuariosService = inject(UsuariosService);

  archivo = signal<File | null>(null);
  cargando = signal(false);
  error = signal('');
  resultado = signal<ResultadoImportacion | null>(null);

  seleccionarArchivo(event: Event): void {
    const input = event.target as HTMLInputElement;
    const archivo = input.files?.[0] ?? null;

    this.error.set('');
    this.resultado.set(null);

    if (!archivo) {
      this.archivo.set(null);
      return;
    }

    const extension = archivo.name.split('.').pop()?.toLowerCase();

    if (extension !== 'xlsx' && extension !== 'csv') {
      this.archivo.set(null);
      input.value = '';
      this.error.set('Selecciona un archivo con formato .xlsx o .csv.');
      return;
    }

    this.archivo.set(archivo);
  }

  importar(): void {
    const archivoSeleccionado = this.archivo();

    if (!archivoSeleccionado) {
      this.error.set('Selecciona un archivo antes de continuar.');
      return;
    }

    this.error.set('');
    this.resultado.set(null);
    this.cargando.set(true);

    this.usuariosService.importar(archivoSeleccionado).subscribe({
      next: (respuesta) => {
        this.resultado.set(respuesta);
        this.cargando.set(false);
      },
      error: (respuesta: HttpErrorResponse) => {
        this.error.set(
          respuesta.error?.message ?? 'No se pudo procesar el archivo.',
        );
        this.cargando.set(false);
      },
    });
  }
}