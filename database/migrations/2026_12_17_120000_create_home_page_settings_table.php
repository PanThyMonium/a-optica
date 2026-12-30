<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('home_page_settings')) {
            return;
        }

        Schema::create('home_page_settings', function (Blueprint $table) {
            $table->id();
            $table->json('hero_slides')->nullable();
            $table->string('favorites_title')->nullable();
            $table->json('favorite_tag_ids')->nullable();
            $table->string('favorites_button_text')->nullable();
            $table->string('favorites_button_url')->nullable();
            $table->string('subscribe_image_desktop')->nullable();
            $table->string('subscribe_image_mobile')->nullable();
            $table->string('subscribe_title')->nullable();
            $table->text('subscribe_text')->nullable();
            $table->string('subscribe_button_text')->nullable();
            $table->json('services_slides')->nullable();
            $table->string('promo_title')->nullable();
            $table->json('promo_product_ids')->nullable();
            $table->string('blog_title')->nullable();
            $table->string('blog_button_text')->nullable();
            $table->string('blog_button_url')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_page_settings');
    }
};