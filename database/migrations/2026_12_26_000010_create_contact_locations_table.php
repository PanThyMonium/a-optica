<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contact_locations', function (Blueprint $table) {$table->id();
            $table->string('city');$table->string('title');
            $table->string('address');$table->string('hours')->default('10.00 — 19.00');
            $table->string('phone')->nullable();$table->string('photo')->nullable();
            $table->text('map_url')->nullable();$table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);$table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_locations');
    }
};