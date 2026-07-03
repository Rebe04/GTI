<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ae_etiquetas', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 100);
            $table->string('color', 20)->default('#6b7280'); // color hex
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ae_etiquetas');
    }
};
