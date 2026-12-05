import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MenuPrincipal } from '../../../shared/menu-principal/menu-principal';
import { CrearUsuarioPayload, UsuarioCreado, UsuariosService } from '../../../services/usuarios';

@Component({
  selector: 'app-nuevo',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MenuPrincipal],
  templateUrl: './nuevo.html',
  styleUrl: './nuevo.css',
})
export class Nuevo {
  private readonly formBuilder = inject(FormBuilder);
  private readonly usuariosService = inject(UsuariosService);

  cargando = signal(false);
  error = signal('');
  creado = signal<UsuarioCreado | null>(null);
  mostrarPassword = signal(false);

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }
  

  formulario = this.formBuilder.nonNullable.group({
    rol_name: ['Usuario', Validators.required],
    nombres: ['', [Validators.required, Validators.maxLength(80)]],
    apellidos: ['', [Validators.required, Validators.maxLength(80)]],
    identificacion: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?!.*(\d)\1{3})\d{10}$/),
      ],
    ],
    fecha_nacimiento: [''],
    username: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(20),
        Validators.pattern(/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/),
      ],
    ],
    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[^A-Za-z\d\s])\S{8,}$/),
      ],
    ],
  });

  guardar(): void {
    this.error.set('');
    this.creado.set(null);

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();

    const datos: CrearUsuarioPayload = {
      ...valores,
      fecha_nacimiento: valores.fecha_nacimiento || null,
    };

    this.cargando.set(true);

    this.usuariosService.crear(datos).subscribe({
      next: (usuario) => {
        this.creado.set(usuario);
        this.formulario.reset();
        this.cargando.set(false);
      },
      error: (respuesta: HttpErrorResponse) => {
        const errores = respuesta.error?.errors as
          | Record<string, string[]>
          | undefined;

        const primerError = errores ? Object.values(errores).flat()[0] : null;

        this.error.set(
          primerError ??
            respuesta.error?.message ??
            'No se pudo crear el usuario.',
        );
        this.cargando.set(false);
      },
    });
  }
}