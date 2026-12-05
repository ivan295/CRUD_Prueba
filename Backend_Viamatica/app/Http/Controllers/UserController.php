<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\Persona;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Rol;


class UserController extends Controller {

    public function index(): JsonResponse {
    
        $usuarios = User::with('persona')->orderBy('id')->get();
        return response()->json(
            $usuarios->map(fn (User $user) => $this->formatoUsuario($user))
        );
    }

    public function show(User $user): JsonResponse {
        $user->load('persona');
        return response()->json($this->formatoUsuario($user));
    }

    private function formatoUsuario(User $user): array {
        return [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'status' => $user->status,
            'persona' => [
                'nombres' => $user->persona->nombres,
                'apellidos' => $user->persona->apellidos,
                'identificacion' => $user->persona->identificacion,
                'fecha_nacimiento' => $user->persona->fecha_nacimiento,
            ],
        ];
    }

    public function store(StoreUserRequest $request): JsonResponse {

        $data = $request->validated();
        [$persona, $user] = DB::transaction(function () use ($data) {
            $persona = Persona::create([
                'nombres' => $data['nombres'],
                'apellidos' => $data['apellidos'],
                'identificacion' => $data['identificacion'],
                'fecha_nacimiento' => $data['fecha_nacimiento'] ?? null,
            ]);

            $user = new User([
                'name' => trim($data['nombres'].' '.$data['apellidos']),
                'username' => $data['username'],
                'email' => $this->generarCorreo($data['nombres'], $data['apellidos']),
                'password' => $data['password'],
            ]);
            $user->persona()->associate($persona);
            $user->save();
            $rolUsuario = Rol::where('rol_name', 'Usuario')->firstOrFail();
            $user->roles()->attach($rolUsuario->id);
            return [$persona, $user];
        });

        return response()->json([
            'id' => $user->id,
            'nombres' => $persona->nombres,
            'apellidos' => $persona->apellidos,
            'identificacion' => $persona->identificacion,
            'username' => $user->username,
            'email' => $user->email,
            'status' => $user->status,
        ], 201);
    }

    private function generarCorreo(string $nombres, string $apellidos, ?int $excluirUsuarioId = null): string {
        $nombres = preg_split('/\s+/', Str::ascii(Str::lower(trim($nombres)))) ?: [];
        $apellidos = preg_split('/\s+/', Str::ascii(Str::lower(trim($apellidos)))) ?: [];
        $base = substr($nombres[0] ?? '', 0, 1).($apellidos[0] ?? '');

        if (isset($apellidos[1])) {
            $base .= substr($apellidos[1], 0, 1);
        }

        $base = preg_replace('/[^a-z0-9]/', '', $base) ?? '';
        $correo = $base.'@mail.com';
        $numero = 1;

        while (
            User::where('email', $correo)
                ->when($excluirUsuarioId, fn ($query) => $query->where('id', '!=', $excluirUsuarioId))
                ->exists()
        ) {
            $correo = $base.$numero.'@mail.com';
            $numero++;
        }
        return $correo;
    }

    public function historialSesiones(User $user): JsonResponse{
    
        $puedeConsultar = auth('api')->user()
        ->roles()
        ->whereHas('opciones', function ($query) {
            $query->where('nombre_opcion', 'consultar_historial');
        })
        ->exists();

        if (! $puedeConsultar) {
            return response()->json([
                'message' => 'No tienes permiso para consultar este historial.',
            ], 403);
        }

        return response()->json([
            'usuario' => [
                'id' => $user->id,
                'username' => $user->username,
            ],
            'sesiones' => $user->loginSessions()
                ->orderByDesc('fecha_ingreso')
                ->get(['id', 'fecha_ingreso', 'fecha_cierre']),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user): JsonResponse {
        
        $data = $request->validated();
        DB::transaction(function () use ($data, $user) {
            $persona = $user->persona;
            $camposPersona = array_intersect_key(
                $data,
                array_flip(['nombres', 'apellidos', 'identificacion', 'fecha_nacimiento'])
            );

            if ($camposPersona !== []) {
                $persona->fill($camposPersona);
                $persona->save();
            }

            if (array_key_exists('nombres', $data) || array_key_exists('apellidos', $data)) {
                $user->name = trim($persona->nombres.' '.$persona->apellidos);
                $user->email = $this->generarCorreo(
                    $persona->nombres,
                    $persona->apellidos,
                    $user->id
                );
            }

            if (array_key_exists('username', $data)) {
                $user->username = $data['username'];
            }

            if (array_key_exists('password', $data)) {
                $user->password = $data['password'];
            }
            $user->save();
        });
        $user->load('persona');
        return response()->json($this->formatoUsuario($user));
    }

    public function destroy(User $user): JsonResponse{
        DB::transaction(function () use ($user) {
            $persona = $user->persona;
            $user->delete();
            if ($persona) {
                $persona->delete();
            }
        });
        return response()->json([
            'message' => 'Usuario eliminado correctamente.',
        ]);
    }

}
