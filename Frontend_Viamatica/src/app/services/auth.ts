import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: {
    id: number;
    username: string;
    email: string;
    status: string;
    roles: string[];
    opciones: string[];
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly apiUrl = environment.apiUrl;

    login(login: string, password: string): Observable<LoginResponse> {
        return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { login, password }).pipe(
            tap((response) => {
            sessionStorage.setItem('access_token', response.access_token);
            sessionStorage.setItem('usuario', JSON.stringify(response.user));
            }),
        );
    }
    logout(): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiUrl}/auth/logout`, {}).pipe(
            tap(() => {sessionStorage.removeItem('access_token');
                sessionStorage.removeItem('usuario');
            }),
    );
}
}