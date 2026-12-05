<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller{

    public function login(LoginRequest $request): JsonResponse{
        
        $data = $request->validated();
        $result = DB::transaction(function () use ($data): array {
        $user = User::query()->where(function ($query) use ($data) {
                    $query->where('email', $data['login'])
                        ->orWhere('username', $data['login']);
                })->lockForUpdate()->first();

        if (! $user) {
            return [
                    'status' => 401,
                    'body' => ['message' => 'Credenciales incorrectas.'],
                ];
            }

            if ($user->status === 'blocked') {
                return [
                    'status' => 423,
                    'body' => ['message' => 'La cuenta está bloqueada.'],
                ];
            }

            if (! Hash::check($data['password'], $user->password)) {
                $user->failed_login_attempts++;

                if ($user->failed_login_attempts >= 3) {
                    $user->status = 'blocked';
                    $user->save();

                    return [
                        'status' => 423,
                        'body' => ['message' => 'La cuenta fue bloqueada por tres intentos fallidos.'],
                    ];
                }

                $remaining = 3 - $user->failed_login_attempts;
                $user->save();

                return [
                    'status' => 401,
                    'body' => [
                        'message' => 'Credenciales incorrectas.',
                        'intentos_restantes' => $remaining,
                    ],
                ];
            }

            $session = $user->loginSessions()
                ->whereNull('fecha_cierre')
                ->latest('fecha_ingreso')
                ->first();

            if ($session) {
                $expiresAt = $session->fecha_ingreso
                    ->copy()
                    ->addMinutes((int) config('jwt.ttl', 60));

                if ($expiresAt->isFuture()) {
                    return [
                        'status' => 409,
                        'body' => ['message' => 'El usuario ya tiene una sesión activa.'],
                    ];
                }
                $session->fecha_cierre = $expiresAt;
                $session->save();
            }

            $user->failed_login_attempts = 0;
            $token = auth('api')->login($user);
            $user->session_active = true;
            $user->save();
            $user->loginSessions()->create([
                'fecha_ingreso' => now(),
            ]);

            return [
                'status' => 200,
                'body' => [
                    'access_token' => $token,
                    'token_type' => 'bearer',
                    'expires_in' => (int) config('jwt.ttl', 60) * 60,
                    'user' => [
                        'id' => $user->id,
                        'username' => $user->username,
                        'email' => $user->email,
                        'status' => $user->status,
                        'roles' => $user->roles()->pluck('rol_name')->values(),
                        'opciones' => $user->roles()
                        ->with('opciones')
                        ->get()
                        ->flatMap(fn ($rol) => $rol->opciones->pluck('nombre_opcion'))
                        ->unique()
                        ->values(),
                    ],
                ],
            ];
        });

        return response()->json($result['body'], $result['status']);
    }



    public function logout(): JsonResponse {
        
        $user = auth('api')->user();
        auth('api')->logout(true);

        DB::transaction(function () use ($user) {
            $session = $user->loginSessions()
                ->whereNull('fecha_cierre')
                ->latest('fecha_ingreso')
                ->first();

            if ($session) {
                $session->fecha_cierre = now();
                $session->save();
            }
            $user->session_active = false;
            $user->save();
        });

        return response()->json([
            'message' => 'Sesión cerrada correctamente.',
        ]);
    }
}
