import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuPrincipal } from '../../../shared/menu-principal/menu-principal';
import { ActualizarUsuarioPayload, UsuarioApi, UsuariosService} from '../../../services/usuarios';

@Component({
  selector: 'app-editar',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MenuPrincipal],
  templateUrl: './editar.html',
  styleUrl: './editar.css',
})
export class Editar implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly usuariosService = inject(UsuariosService);

  idUsuario = 0;
  cargando = signal(true);
  guardando = signal(false);
  error = signal('');
  mensaje = signal('');
  mostrarPassword = signal(false);

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }

  formulario = this.formBuilder.nonNullable.group({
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
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[^A-Za-z\d\s])\S{8,}$/),
      ],
    ],
  });

  ngOnInit(): void {
    this.idUsuario = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(this.idUsuario) || this.idUsuario < 1) {
      this.error.set('El identificador del usuario no es válido.');
      this.cargando.set(false);
      return;
    }

    this.usuariosService.obtener(this.idUsuario).subscribe({
      next: (usuario) => {
        this.formulario.patchValue({
          nombres: usuario.persona.nombres,
          apellidos: usuario.persona.apellidos,
          identificacion: usuario.persona.identificacion,
          fecha_nacimiento: usuario.persona.fecha_nacimiento?.slice(0, 10) ?? '',
          username: usuario.username,
        });
        this.cargando.set(false);
      },
      error: (respuesta: HttpErrorResponse) => {
        this.error.set(
          respuesta.status === 403
            ? 'No tienes permiso para editar este usuario.'
            : 'No se pudieron cargar los datos del usuario.',
        );
        this.cargando.set(false);
      },
    });
  }

  guardar(): void {
    this.error.set('');
    this.mensaje.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();

    const datos: ActualizarUsuarioPayload = {
      nombres: valores.nombres,
      apellidos: valores.apellidos,
      identificacion: valores.identificacion,
      fecha_nacimiento: valores.fecha_nacimiento || null,
      username: valores.username,
    };

    if (valores.password.trim()) {
      datos.password = valores.password;
    }

    this.guardando.set(true);

    this.usuariosService.actualizar(this.idUsuario, datos).subscribe({
      next: () => {
        this.mensaje.set('Los datos del usuario se actualizaron correctamente.');
        this.formulario.controls.password.reset('');
        this.guardando.set(false);
      },
      error: (respuesta: HttpErrorResponse) => {
        const errores = respuesta.error?.errors as
          | Record<string, string[]>
          | undefined;
        const primerError = errores ? Object.values(errores).flat()[0] : null;

        this.error.set(
          primerError ??
            respuesta.error?.message ??
            'No se pudieron guardar los cambios.',
        );
        this.guardando.set(false);
      },
    });
  }
}