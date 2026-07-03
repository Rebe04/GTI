<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ae_artefactos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ae_categoria_id')
                  ->constrained('ae_categorias')
                  ->onDelete('cascade');
            $table->string('titulo');
            $table->text('descripcion')->nullable();
            $table->string('version', 50)->nullable();
            $table->string('estado', 50)->default('Publicado');
            $table->softDeletes();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ae_artefactos');
    }
};
