<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('slider_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('slider_id')->constrained('sliders')->cascadeOnDelete();
            $table->string('title', 255)->nullable();
            $table->string('subtitle', 500)->nullable();
            $table->text('description')->nullable();
            $table->string('image_url', 500);
            $table->string('mobile_image_url', 500)->nullable();
            $table->string('video_url', 500)->nullable();
            $table->string('link_url', 500)->nullable();
            $table->string('link_text', 100)->nullable();
            $table->string('text_position', 20)->default('center');
            $table->string('text_color', 7)->default('#FFFFFF');
            $table->string('overlay_color', 9)->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('slider_items');
    }
};
