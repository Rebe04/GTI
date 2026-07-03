<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('equipos', function (Blueprint $table) {
            // Replace free-text tipo with a controlled vocabulary
            // We keep tipo as string (not enum) for flexibility, but validate at app level
            $table->foreignId('responsable_id')
                ->nullable()
                ->after('area_id')
                ->constrained('users')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('equipos', function (Blueprint $table) {
            $table->dropForeignIdFor(\App\Models\User::class, 'responsable_id');
            $table->dropColumn('responsable_id');
        });
    }
};
