<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('posts') || Schema::hasColumn('posts', 'blog_category_id')) {
            return;
        }

        Schema::table('posts', function (Blueprint $table) {
            $table->foreignId('blog_category_id')
                ->nullable()
                ->after('id')
                ->constrained('blog_categories')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        if (!Schema::hasTable('posts') || !Schema::hasColumn('posts', 'blog_category_id')) {
            return;
        }

        Schema::table('posts', function (Blueprint $table) {
            $table->dropConstrainedForeignId('blog_category_id');
        });
    }
};