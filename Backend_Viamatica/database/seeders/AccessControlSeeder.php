<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Opcion;
use App\Models\Rol;

class AccessControlSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void {
        $administrador = Rol::firstOrCreate([
            'rol_name' => 'Administrador',
        ]);

        $usuario = Rol::firstOrCreate([
            'rol_name' => 'Usuario',
        ]);

        $asignarOpciones = function (array $nombres): array {
            return collect($nombres)->map(fn (string $nombre) => Opcion::firstOrCreate(['nombre_opcion' => $nombre,])->id)
            ->all();
        };

        $administrador->opciones()->syncWithoutDetaching(
            $asignarOpciones([
                'ver_bienvenida',
                'ver_dashboard',
                'gestionar_usuarios',
                'cargar_usuarios',
                'buscar_usuarios',
                'cambiar_estado_usuarios',
                'consultar_historial',
            ])
        );

        $usuario->opciones()->syncWithoutDetaching(
            $asignarOpciones([
                'ver_bienvenida',
                'editar_mis_datos',
            ])
        );
    }
}
