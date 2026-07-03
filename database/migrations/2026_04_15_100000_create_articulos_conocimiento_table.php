<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articulos_conocimiento', function (Blueprint $table) {
            $table->id();
            $table->string('titulo');
            $table->longText('contenido');
            $table->string('categoria')->default('General');
            $table->foreignId('autor_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedInteger('vistas')->default(0);
            $table->boolean('es_publico')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articulos_conocimiento');
    }
};
