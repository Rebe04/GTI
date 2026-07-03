<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('licencias', function (Blueprint $table) {
            $table->integer('duracion_meses')->nullable()->after('cupos_totales');
            $table->date('fecha_activacion')->nullable()->after('duracion_meses');
        });

        Schema::table('equipo_licencia', function (Blueprint $table) {
            $table->date('fecha_activacion')->nullable()->after('fecha_instalacion');
            $table->date('fecha_vencimiento')->nullable()->after('fecha_activacion');
        });
    }

    public function down(): void
    {
        Schema::table('licencias', function (Blueprint $table) {
            $table->dropColumn(['duracion_meses', 'fecha_activacion']);
        });

        Schema::table('equipo_licencia', function (Blueprint $table) {
            $table->dropColumn(['fecha_activacion', 'fecha_vencimiento']);
        });
    }
};
