<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ae_artefacto_etiqueta', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ae_artefacto_id')
                  ->constrained('ae_artefactos')
                  ->onDelete('cascade');
            $table->foreignId('ae_etiqueta_id')
                  ->constrained('ae_etiquetas')
                  ->onDelete('cascade');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ae_artefacto_etiqueta');
    }
};
