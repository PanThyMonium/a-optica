<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('header_logo')->default('/img/logo.png');
            $table->string('header_cta_text')->default('Записатись на прийом');
            $table->string('header_cta_url')->default('/appointment');
            $table->string('header_search_placeholder')->default('Пошук у каталозі');

            $table->string('footer_logo')->default('/img/logo-footer.png');
            $table->string('footer_phone')->default('0800 210 522');
            $table->string('footer_contact_title')->default("Зв'яжіться з нами");
            $table->text('footer_contact_text')->nullable();
            $table->string('footer_contact_button_text')->default('Зв’язатися із нами');
            $table->string('footer_contact_button_url')->default('/contacts');

            $table->string('social_facebook')->nullable();
            $table->string('social_instagram')->nullable();
            $table->string('social_pinterest')->nullable();
            $table->string('social_tiktok')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
    }
};