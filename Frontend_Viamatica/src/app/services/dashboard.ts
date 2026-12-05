import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface DashboardEstadisticas {
  total_usuarios: number;
  sesiones_activas: number;
  sesiones_inactivas: number;
  usuarios_bloqueados: number;
  intentos_fallidos_actuales: number;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/dashboard/estadisticas`;

  obtenerEstadisticas(): Observable<DashboardEstadisticas> {
    return this.http.get<DashboardEstadisticas>(this.url);
  }
}