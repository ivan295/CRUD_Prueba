<?php

namespace App\Imports;

use App\Models\Persona;
use App\Models\Rol;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use PhpOffice\PhpSpreadsheet\Shared\Date as ExcelDate;

class UsuariosImport implements ToCollection, WithHeadingRow
{
    private int $totalCreados = 0;

    private array $filasConErrores = [];

    public function collection(Collection $filas): void
    {
        foreach ($filas as $indice => $fila) {
            $numeroFila = $indice + 2;
            $datos = $fila->toArray();

            if (collect($datos)->filter(fn ($valor) => $valor !== null && $valor !== '')->isEmpty()) {
                continue;
            }

            $datos['rol_name'] = trim((string) ($datos['rol_name'] ?? 'Usuario')) ?: 'Usuario';
            $datos['fecha_nacimiento'] = $this->normalizarFecha(
                $datos['fecha_nacimiento'] ?? null
            );

            $validador = Validator::make($datos, [
                'nombres' => ['required', 'string', 'max:80'],
                'apellidos' => ['required', 'string', 'max:80'],
                'identificacion' => [
                    'required',
                    'digits:10',
                    'not_regex:/(\d)\1{3}/',
                    'unique:persona,identificacion',
                ],
                'fecha_nacimiento' => ['nullable', 'date'],
                'username' => [
                    'required',
                    'alpha_num',
                    'min:8',
                    'max:20',
                    'regex:/^(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/',
                    'unique:users,username',
                ],
                'password' => [
                    'required',
                    'string',
                    'min:8',
                    'regex:/^(?=.*[A-Z])(?=.*[^A-Za-z\d\s])\S+$/',
                ],
                'rol_name' => ['required', 'string', 'exists:rol,rol_name'],
            ]);

            if ($validador->fails()) {
                $this->filasConErrores[] = [
                    'fila' => $numeroFila,
                    'mensaje' => implode(' ', $validador->errors()->all()),
                ];

                continue;
            }

            try {
                DB::transaction(function () use ($datos): void {
                    $persona = Persona::create([
                        'nombres' => trim($datos['nombres']),
                        'apellidos' => trim($datos['apellidos']),
                        'identificacion' => $datos['identificacion'],
                        'fecha_nacimiento' => $datos['fecha_nacimiento'] ?: null,
                    ]);

                    $user = new User([
                        'name' => trim($datos['nombres'].' '.$datos['apellidos']),
                        'username' => $datos['username'],
                        'email' => $this->generarCorreo(
                            $datos['nombres'],
                            $datos['apellidos'],
                        ),
                        'password' => $datos['password'],
                    ]);

                    $user->persona()->associate($persona);
                    $user->save();

                    $rol = Rol::where('rol_name', $datos['rol_name'])->firstOrFail();
                    $user->roles()->attach($rol->id);
                });

                $this->totalCreados++;
            } catch (Throwable $error) {
                $this->filasConErrores[] = [
                    'fila' => $numeroFila,
                    'mensaje' => 'No se pudo crear el usuario. Revisa si sus datos están duplicados.',
                ];
            }
        }
    }

    public function creados(): int
    {
        return $this->totalCreados;
    }

    public function errores(): array
    {
        return $this->filasConErrores;
    }

    private function normalizarFecha(mixed $fecha): ?string
    {
        if ($fecha === null || $fecha === '') {
            return null;
        }

        if (is_numeric($fecha)) {
            return ExcelDate::excelToDateTimeObject((float) $fecha)->format('Y-m-d');
        }

        return (string) $fecha;
    }

    private function generarCorreo(string $nombres, string $apellidos): string
    {
        $partesNombres = preg_split(
            '/\s+/',
            Str::ascii(Str::lower(trim($nombres))),
        ) ?: [];

        $partesApellidos = preg_split(
            '/\s+/',
            Str::ascii(Str::lower(trim($apellidos))),
        ) ?: [];

        $base = substr($partesNombres[0] ?? '', 0, 1).($partesApellidos[0] ?? '');

        if (isset($partesApellidos[1])) {
            $base .= substr($partesApellidos[1], 0, 1);
        }

        $base = preg_replace('/[^a-z0-9]/', '', $base) ?? '';
        $correo = $base.'@mail.com';
        $numero = 1;

        while (User::where('email', $correo)->exists()) {
            $correo = $base.$numero.'@mail.com';
            $numero++;
        }

        return $correo;
    }
}