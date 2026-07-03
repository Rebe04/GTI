<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mantenimientos', function (Blueprint $table) {
            $table->id();
            $table->string('titulo');
            $table->text('descripcion')->nullable();
            $table->foreignId('equipo_id')->nullable()->constrained('equipos')->nullOnDelete();
            $table->foreignId('area_id')->nullable()->constrained('areas')->nullOnDelete();
            $table->foreignId('tecnico_id')->nullable()->constrained('users')->nullOnDelete();
            $table->date('fecha_programada');
            $table->string('prioridad')->default('Media');   // Baja | Media | Alta | Urgente
            $table->string('estado')->default('Pendiente'); // Pendiente | En Proceso | Completado | Cancelado
            $table->boolean('es_recurrente')->default(false);
            $table->unsignedInteger('frecuencia_dias')->nullable(); // repetir cada N días
            $table->timestamps();

            $table->index('fecha_programada');
            $table->index('estado');
            $table->index('tecnico_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mantenimientos');
    }
};
