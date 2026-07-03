<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tarea_proyecto_user', function (Blueprint $table) {
            $table->foreignId('tarea_proyecto_id')
                ->constrained('tarea_proyectos')
                ->cascadeOnDelete();
            $table->foreignId('user_id')
                ->constrained('users')
                ->cascadeOnDelete();
            $table->primary(['tarea_proyecto_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tarea_proyecto_user');
    }
};
