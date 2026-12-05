<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rol', function (Blueprint $table) {
            $table->id();
            $table->string('rol_name', 50)->unique();
            $table->timestamps();
        });

        Schema::create('opciones', function (Blueprint $table) {
            $table->id();
            $table->string('nombre_opcion', 60)->unique();
            $table->timestamps();
        });

        Schema::create('rol_usuarios', function (Blueprint $table) {
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('rol_id')->constrained('rol')->cascadeOnDelete();
            $table->primary(['user_id', 'rol_id']);
        });

        Schema::create('rol_rolopciones', function (Blueprint $table) {
            $table->foreignId('rol_id')->constrained('rol')->cascadeOnDelete();
            $table->foreignId('opcion_id')->constrained('opciones')->cascadeOnDelete();
            $table->primary(['rol_id', 'opcion_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rol_rolopciones');
        Schema::dropIfExists('rol_usuarios');
        Schema::dropIfExists('opciones');
        Schema::dropIfExists('rol');
    }
};