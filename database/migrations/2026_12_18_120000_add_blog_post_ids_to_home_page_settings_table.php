<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('home_page_settings')) {
            return;
        }

        if (!Schema::hasColumn('home_page_settings', 'blog_post_ids')) {
            Schema::table('home_page_settings', function (Blueprint $table) {
                $table->json('blog_post_ids')->nullable()->after('blog_title');
            });
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('home_page_settings')) {
            return;
        }

        if (Schema::hasColumn('home_page_settings', 'blog_post_ids')) {
            Schema::table('home_page_settings', function (Blueprint $table) {
                $table->dropColumn('blog_post_ids');
            });
        }
    }
};