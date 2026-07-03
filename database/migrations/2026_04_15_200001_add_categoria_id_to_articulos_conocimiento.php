<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('articulos_conocimiento', function (Blueprint $table) {
            $table->dropColumn('categoria');
            $table->foreignId('categoria_id')
                ->nullable()
                ->after('contenido')
                ->constrained('categoria_conocimientos')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('articulos_conocimiento', function (Blueprint $table) {
            $table->dropForeign(['categoria_id']);
            $table->dropColumn('categoria_id');
            $table->string('categoria')->default('General');
        });
    }
};
