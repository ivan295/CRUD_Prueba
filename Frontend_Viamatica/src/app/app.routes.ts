import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Bienvenida } from './pages/bienvenida/bienvenida';
import { authGuard } from './guards/auth-guard';
import { Usuarios } from './pages/usuarios/usuarios';
import { Dashboard } from './pages/dashboard/dashboard';
import { optionGuard } from './guards/auth-guard';
import { Nuevo } from './pages/usuarios/nuevo/nuevo';
import { Editar } from './pages/usuarios/editar/editar';
import { Importar } from './pages/usuarios/importar/importar';


export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: Login },
    { path: 'bienvenida', component: Bienvenida, canActivate: [authGuard] },
    { path: 'usuarios', component: Usuarios, canActivate: [authGuard] },
    { path: 'usuarios', component: Usuarios, canActivate: [optionGuard('gestionar_usuarios')]},
    { path: 'dashboard', component: Dashboard, canActivate: [optionGuard('ver_dashboard')]},
    { path: 'usuarios/nuevo', component: Nuevo, canActivate: [optionGuard('gestionar_usuarios')]},
    { path: 'usuarios/:id/editar', component: Editar, canActivate: [optionGuard('gestionar_usuarios')]},
    { path: 'usuarios/importar', component: Importar, canActivate: [optionGuard('cargar_usuarios')]},
    { path: '**', redirectTo: 'login' },
];