import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UsuarioApi {
  id: number;
  username: string;
  email: string;
  status: string;
  roles?: string[];
  persona: {
    nombres: string;
    apellidos: string;
    identificacion: string;
    fecha_nacimiento: string | null;
  };
}
export interface CrearUsuarioPayload {
  nombres: string;
  apellidos: string;
  identificacion: string;
  fecha_nacimiento: string | null;
  username: string;
  password: string;
  rol_name: string;
}

export interface ActualizarUsuarioPayload {
  nombres: string;
  apellidos: string;
  identificacion: string;
  fecha_nacimiento: string | null;
  username: string;
  password?: string;
}

export interface UsuarioCreado {
  id: number;
  nombres: string;
  apellidos: string;
  identificacion: string;
  username: string;
  email: string;
  status: string;
  roles: string[];
}

export interface ResultadoImportacion {
  message: string;
  creados: number;
  errores: Array<{
    fila: number;
    mensaje: string;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/usuarios`;

  listar(): Observable<UsuarioApi[]> {
    return this.http.get<UsuarioApi[]>(this.apiUrl);
  }

  crear(datos: CrearUsuarioPayload): Observable<UsuarioCreado> {
    return this.http.post<UsuarioCreado>(this.apiUrl, datos);
  }

  obtener(id: number): Observable<UsuarioApi> {
    return this.http.get<UsuarioApi>(`${this.apiUrl}/${id}`);
  }

  actualizar(id: number, datos: ActualizarUsuarioPayload): Observable<UsuarioApi> {
    return this.http.patch<UsuarioApi>(`${this.apiUrl}/${id}`, datos);
  }

  actualizarEstado(id: number,status: 'active' | 'blocked'): Observable<{ message: string; status: string }> {
    return this.http.patch<{ message: string; status: string }>(`${this.apiUrl}/${id}/estado`,{ status });
  }

  importar(archivo: File): Observable<ResultadoImportacion> {
    const formulario = new FormData();
    formulario.append('archivo', archivo);
    return this.http.post<ResultadoImportacion>(`${this.apiUrl}/importar`,formulario);
  }

}