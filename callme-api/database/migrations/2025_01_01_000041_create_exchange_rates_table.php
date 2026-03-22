<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exchange_rates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('base_currency_id')->constrained('currencies')->cascadeOnDelete();
            $table->foreignUuid('target_currency_id')->constrained('currencies')->cascadeOnDelete();
            $table->decimal('rate', 18, 8);
            $table->decimal('buy_rate', 18, 8)->nullable();
            $table->decimal('sell_rate', 18, 8)->nullable();
            $table->string('source', 30)->default('manual');
            $table->string('source_name', 100)->nullable();
            $table->boolean('is_active')->default(true);
            $table->integer('priority')->default(0);
            $table->timestamp('valid_from')->useCurrent();
            $table->timestamp('valid_until')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->timestamps();

            $table->unique(['base_currency_id', 'target_currency_id', 'source'], 'exchange_rates_unique');
            $table->index(['base_currency_id', 'target_currency_id'], 'idx_exchange_rates_pair');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exchange_rates');
    }
};
