<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pos_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('shift_id')->constrained('pos_shifts');
            $table->foreignUuid('order_id')->nullable()->constrained('orders');
            $table->string('type', 20);
            $table->string('payment_method', 20);
            $table->decimal('amount', 10, 2);
            $table->decimal('cash_received', 10, 2)->nullable();
            $table->decimal('change_due', 10, 2)->nullable();
            $table->string('receipt_number', 50)->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('shift_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pos_transactions');
    }
};
