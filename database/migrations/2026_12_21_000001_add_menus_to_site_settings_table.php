<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {
            $table->json('header_menu')->nullable()->after('header_search_placeholder');$table->json('footer_menu')->nullable()->after('footer_contact_button_url');
        });
    }

    public function down(): void
    {
        Schema::table('site_settings', function (Blueprint $table) {$table->dropColumn(['header_menu', 'footer_menu']);
        });
    }
};