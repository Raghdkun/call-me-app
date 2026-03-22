<?php

namespace App\Jobs;

use App\Models\Inventory;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\Refund;
use App\Services\NatsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessRefund implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 60;

    public function __construct(
        public Refund $refund
    ) {}

    public function handle(NatsService $natsService): void
    {
        $order = $this->refund->order;

        // Restore inventory for refunded items
        foreach ($order->items as $item) {
            $inventory = Inventory::where('product_variant_id', $item->product_variant_id)->first();
            if ($inventory && $inventory->track_inventory) {
                $inventory->increment('quantity', $item->quantity);

                InventoryMovement::create([
                    'inventory_id' => $inventory->id,
                    'type' => 'return',
                    'quantity' => $item->quantity,
                    'reason' => "Refund for order #{$order->order_number}",
                    'reference_type' => 'refund',
                    'reference_id' => $this->refund->id,
                ]);
            }
        }

        $this->refund->update(['status' => 'completed', 'processed_at' => now()]);

        $natsService->publish('payment.refunded', [
            'refund_id' => $this->refund->id,
            'order_id' => $order->id,
            'amount' => $this->refund->amount,
        ]);

        Log::info('Refund processed', ['refund_id' => $this->refund->id]);
    }
}
