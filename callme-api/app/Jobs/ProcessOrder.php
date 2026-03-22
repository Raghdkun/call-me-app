<?php

namespace App\Jobs;

use App\Events\OrderCreated;
use App\Models\Inventory;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Services\NatsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessOrder implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 30;

    public function __construct(
        public Order $order
    ) {}

    public function handle(NatsService $natsService): void
    {
        // Deduct inventory
        foreach ($this->order->items as $item) {
            $inventory = Inventory::where('product_variant_id', $item->product_variant_id)->first();
            if ($inventory && $inventory->track_inventory) {
                $inventory->decrement('quantity', $item->quantity);

                InventoryMovement::create([
                    'inventory_id' => $inventory->id,
                    'type' => 'sale',
                    'quantity' => -$item->quantity,
                    'reason' => "Order #{$this->order->order_number}",
                    'reference_type' => 'order',
                    'reference_id' => $this->order->id,
                ]);

                if ($inventory->fresh()->isLowStock) {
                    event(new \App\Events\LowStockAlert($inventory->fresh()));
                }
            }
        }

        // Broadcast event
        event(new OrderCreated($this->order));

        // Publish to NATS
        $natsService->publish('order.created', [
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'customer_id' => $this->order->customer_id,
            'total_amount' => $this->order->total_amount,
            'currency' => $this->order->currency,
        ]);

        Log::info('Order processed', ['order_id' => $this->order->id]);
    }
}
