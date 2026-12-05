import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { DashboardEstadisticas, DashboardService } from '../../services/dashboard';
import { MenuPrincipal } from '../../shared/menu-principal/menu-principal';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MenuPrincipal],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  estadisticas = signal<DashboardEstadisticas | null>(null);
  cargando = signal(true);
  error = signal('');

  ngOnInit(): void {
    this.cargarEstadisticas();
  }

  cargarEstadisticas(): void {
    this.cargando.set(true);
    this.error.set('');

    this.dashboardService.obtenerEstadisticas().subscribe({
      next: (datos) => {
        this.estadisticas.set(datos);
        this.cargando.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando.set(false);

        if (error.status === 401) {
          this.error.set('Tu sesión expiró. Inicia sesión nuevamente.');
        } else if (error.status === 403) {
          this.error.set('Tu cuenta no tiene permiso para ver el dashboard.');
        } else {
          this.error.set('No se pudieron cargar los indicadores.');
        }
      },
    });
  }
}