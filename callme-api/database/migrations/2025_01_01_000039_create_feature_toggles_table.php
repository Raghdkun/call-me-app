<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('feature_toggles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('key', 100)->unique();
            $table->string('name', 255);
            $table->text('description')->nullable();
            $table->boolean('is_enabled')->default(true);
            $table->string('group_name', 50)->default('general');
            $table->jsonb('config')->default('{}');
            $table->jsonb('target_apps')->default('["web", "mobile", "pos", "dashboard"]');
            $table->integer('sort_order')->default(0);
            $table->uuid('updated_by')->nullable();
            $table->timestamps();

            $table->index('key');
            $table->index('group_name');
            $table->index('is_enabled');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feature_toggles');
    }
};
