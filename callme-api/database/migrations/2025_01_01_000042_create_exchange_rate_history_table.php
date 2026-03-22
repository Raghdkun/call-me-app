<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('exchange_rate_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('base_currency_id')->constrained('currencies')->cascadeOnDelete();
            $table->foreignUuid('target_currency_id')->constrained('currencies')->cascadeOnDelete();
            $table->decimal('rate', 18, 8);
            $table->decimal('buy_rate', 18, 8)->nullable();
            $table->decimal('sell_rate', 18, 8)->nullable();
            $table->string('source', 30)->default('manual');
            $table->timestamp('recorded_at')->useCurrent();
            $table->jsonb('metadata')->default('{}');

            $table->index(['base_currency_id', 'target_currency_id'], 'idx_exchange_rate_history_pair');
            $table->index('recorded_at', 'idx_exchange_rate_history_recorded');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('exchange_rate_history');
    }
};
