<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('filename', 255);
            $table->string('original_filename', 255);
            $table->string('mime_type', 100);
            $table->integer('size');
            $table->string('path', 500);
            $table->string('url', 500);
            $table->string('alt_text', 255)->nullable();
            $table->string('folder', 100)->default('general');
            $table->integer('width')->nullable();
            $table->integer('height')->nullable();
            $table->jsonb('thumbnails')->default('{}');
            $table->uuid('uploaded_by')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media');
    }
};
