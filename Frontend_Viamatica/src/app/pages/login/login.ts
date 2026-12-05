import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal  } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  mensaje = signal('');
  cargando = signal(false);
  mostrarPassword = signal(false);

  alternarPassword(): void {
    this.mostrarPassword.update((visible) => !visible);
  }

  formulario = this.formBuilder.nonNullable.group({
    identificador: ['', Validators.required],
    password: ['', Validators.required],
  });

  ingresar(): void {
    this.mensaje.set('');

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { identificador, password } = this.formulario.getRawValue();
    this.cargando.set(true);

    this.authService.login(identificador, password).subscribe({
      next: () => {
        this.cargando.set(false);
        void this.router.navigateByUrl('/bienvenida');
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);
        const mensajeServidor = error.error?.message;
        const intentosRestantes = error.error?.intentos_restantes;

        let mensaje = typeof mensajeServidor === 'string' ? mensajeServidor : 'No se pudo iniciar sesión. Verifica tus datos e inténtalo nuevamente.';

        if (typeof intentosRestantes === 'number') {
          mensaje += ` Te quedan ${intentosRestantes} intento(s).`;
        }

        this.mensaje.set(mensaje);
      },
    });
  }

  recuperarContrasena(): void {
    this.mensaje.set('La recuperación de contraseña estará disponible al conectar ese servicio.');
  }
}