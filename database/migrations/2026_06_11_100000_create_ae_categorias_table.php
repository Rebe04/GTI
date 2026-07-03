<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ae_categorias', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 100);
            $table->text('descripcion')->nullable();
            $table->string('icono', 100)->nullable(); // Nombre de icono Lucide
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ae_categorias');
    }
};
