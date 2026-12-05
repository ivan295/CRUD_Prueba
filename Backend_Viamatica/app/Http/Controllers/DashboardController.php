<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function estadisticas(): JsonResponse
    {
        $usuario = auth('api')->user();

        $puedeVerDashboard = $usuario->roles()
            ->whereHas('opciones', function ($query) {
                $query->where('nombre_opcion', 'ver_dashboard');
            })
            ->exists();

        if (! $puedeVerDashboard) {
            return response()->json([
                'message' => 'No tienes permiso para ver el dashboard.',
            ], 403);
        }

        return response()->json([
            'total_usuarios' => User::count(),
            'sesiones_activas' => User::where('session_active', true)->count(),
            'sesiones_inactivas' => User::where('session_active', false)->count(),
            'usuarios_bloqueados' => User::where('status', 'blocked')->count(),
            'intentos_fallidos_actuales' => User::sum('failed_login_attempts'),
        ]);
    }
}