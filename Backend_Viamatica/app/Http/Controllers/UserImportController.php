<?php

namespace App\Http\Controllers;

use App\Imports\UsuariosImport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Throwable;

class UserImportController extends Controller
{
    public function importar(Request $request): JsonResponse
    {
        $usuario = auth('api')->user();

        $esAdmin = $usuario->roles()
            ->where('rol_name', 'Administrador')
            ->exists();

        if (! $esAdmin) {
            return response()->json([
                'message' => 'Solo un administrador puede importar usuarios.',
            ], 403);
        }

        $datos = $request->validate([
            'archivo' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:10240'],
        ]);

        $importacion = new UsuariosImport();

        try {
            Excel::import($importacion, $datos['archivo']);
        } catch (Throwable $error) {
            return response()->json([
                'message' => 'No se pudo leer el archivo. Verifica su formato y encabezados.',
            ], 422);
        }

        return response()->json([
            'message' => 'Importación procesada.',
            'creados' => $importacion->creados(),
            'errores' => $importacion->errores(),
        ]);
    }
}