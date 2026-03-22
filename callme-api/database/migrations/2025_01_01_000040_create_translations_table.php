<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('translations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('translatable_type', 100);
            $table->uuid('translatable_id');
            $table->char('locale', 2);
            $table->string('field', 100);
            $table->text('value');
            $table->timestamps();

            $table->unique(['translatable_type', 'translatable_id', 'locale', 'field'], 'translations_unique');
            $table->index(['translatable_type', 'translatable_id', 'locale'], 'idx_translations_lookup');
            $table->index('locale', 'idx_translations_locale');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('translations');
    }
};
