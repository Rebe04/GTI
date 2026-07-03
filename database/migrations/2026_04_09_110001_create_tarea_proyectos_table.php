<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tarea_proyectos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('proyecto_id')->constrained('proyectos')->cascadeOnDelete();
            $table->string('titulo');
            $table->text('descripcion')->nullable();
            // Kanban column: Por Hacer | En Progreso | En Revisión | Completado
            $table->string('estado_kanban')->default('Por Hacer');
            $table->foreignId('asignado_a')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedTinyInteger('orden')->default(0);
            $table->timestamps();

            $table->index(['proyecto_id', 'estado_kanban']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tarea_proyectos');
    }
};
