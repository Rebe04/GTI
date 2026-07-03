<?php

namespace Database\Seeders;

use App\Models\CategoriaConocimiento;
use Illuminate\Database\Seeder;

class CategoriaConocimientoSeeder extends Seeder
{
    public function run(): void
    {
        $categorias = [
            ['nombre' => 'General',    'icono' => 'BookOpen'],
            ['nombre' => 'Redes',      'icono' => 'Network'],
            ['nombre' => 'Impresoras', 'icono' => 'Printer'],
            ['nombre' => 'Software',   'icono' => 'Code2'],
            ['nombre' => 'Hardware',   'icono' => 'Cpu'],
            ['nombre' => 'Correo',     'icono' => 'Mail'],
        ];

        foreach ($categorias as $cat) {
            CategoriaConocimiento::firstOrCreate(
                ['nombre' => $cat['nombre']],
                ['icono'  => $cat['icono']]
            );
        }
    }
}
