<?php

namespace Database\Seeders;

use App\Models\Configuracion;
use App\Models\Marca;
use Illuminate\Database\Seeder;

class ConfiguracionSeeder extends Seeder
{
    public function run(): void
    {
        // ── Parámetros globales ──────────────────────────────────────────────
        $defaults = [
            ['clave' => 'nombre_institucion',    'valor' => 'Alcaldía Municipal de San Martín', 'tipo' => 'string'],
            ['clave' => 'correo_soporte',         'valor' => 'soporte@alcaldia.gob.sv',          'tipo' => 'string'],
            ['clave' => 'correo_notificaciones',  'valor' => 'notificaciones@alcaldia.gob.sv',   'tipo' => 'string'],
            ['clave' => 'sla_horas_alta',         'valor' => '4',                                'tipo' => 'number'],
            ['clave' => 'sla_horas_media',        'valor' => '24',                               'tipo' => 'number'],
            ['clave' => 'sla_horas_baja',         'valor' => '72',                               'tipo' => 'number'],
            ['clave' => 'notificaciones_email',   'valor' => 'true',                             'tipo' => 'boolean'],
        ];

        foreach ($defaults as $cfg) {
            Configuracion::firstOrCreate(
                ['clave' => $cfg['clave']],
                ['valor' => $cfg['valor'], 'tipo' => $cfg['tipo']]
            );
        }

        // ── Marcas de equipo por defecto ──────────────────────────────────
        $marcas = ['HP', 'Dell', 'Lenovo', 'Epson', 'Canon', 'Brother', 'Samsung', 'Huawei', 'TP-Link', 'Cisco', 'Otro'];

        foreach ($marcas as $nombre) {
            Marca::firstOrCreate(['nombre' => $nombre]);
        }
    }
}
