<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('licencias', function (Blueprint $table) {
            // Nullable a nivel BD: las licencias ya registradas en producción
            // no tienen número; la obligatoriedad se exige en la validación.
            $table->string('numero_licencia')->nullable()->unique()->after('tipo');
        });
    }

    public function down(): void
    {
        Schema::table('licencias', function (Blueprint $table) {
            $table->dropColumn('numero_licencia');
        });
    }
};
