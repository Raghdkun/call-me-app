<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('app_metadata', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('app_id', 50)->unique();
            $table->string('app_name', 100)->default('Call Me');
            $table->string('app_short_name', 50)->default('CallMe');
            $table->text('description')->nullable();
            $table->string('tagline', 255)->nullable();
            $table->string('favicon_url', 500)->nullable();
            $table->string('icon_192_url', 500)->nullable();
            $table->string('icon_512_url', 500)->nullable();
            $table->string('apple_touch_icon_url', 500)->nullable();
            $table->string('splash_screen_url', 500)->nullable();
            $table->string('og_image_url', 500)->nullable();
            $table->string('theme_color', 7)->default('#3B82F6');
            $table->string('background_color', 7)->default('#FFFFFF');
            $table->string('msapplication_tile_color', 7)->nullable();
            $table->jsonb('manifest_extra')->default('{}');
            $table->string('seo_title', 255)->nullable();
            $table->text('seo_description')->nullable();
            $table->text('seo_keywords')->nullable();
            $table->string('google_analytics_id', 50)->nullable();
            $table->string('facebook_pixel_id', 50)->nullable();
            $table->text('custom_head_scripts')->nullable();
            $table->text('custom_body_scripts')->nullable();
            $table->jsonb('social_links')->default('{}');
            $table->jsonb('contact_info')->default('{}');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('app_metadata');
    }
};
