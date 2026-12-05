import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UsuarioApi {
  id: number;
  username: string;
  email: string;
  status: string;
  persona: {
    nombres: string;
    apellidos: string;
    identificacion: string;
    fecha_nacimiento: string | null;
  };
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
}