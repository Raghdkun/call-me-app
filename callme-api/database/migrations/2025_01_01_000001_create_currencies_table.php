<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('currencies', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->char('code', 3)->unique();
            $table->string('name', 100);
            $table->string('name_ar', 100)->nullable();
            $table->string('symbol', 10);
            $table->string('symbol_native', 10)->nullable();
            $table->integer('decimal_digits')->default(2);
            $table->decimal('rounding', 10, 4)->default(0);
            $table->boolean('is_base')->default(false);
            $table->boolean('is_active')->default(true);
            $table->string('position', 10)->default('before');
            $table->string('thousands_separator', 5)->default(',');
            $table->string('decimal_separator', 5)->default('.');
            $table->boolean('space_between')->default(false);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('currencies');
    }
};
