<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sliders', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('name', 255);
            $table->string('slug', 255)->unique();
            $table->string('position', 50)->default('home_hero');
            $table->boolean('autoplay')->default(true);
            $table->integer('autoplay_speed')->default(5000);
            $table->boolean('is_active')->default(true);
            $table->jsonb('target_apps')->default('["web", "mobile"]');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['is_active', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sliders');
    }
};
