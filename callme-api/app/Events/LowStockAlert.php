<?php

namespace App\Events;

use App\Models\Inventory;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class LowStockAlert implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Inventory $inventory
    ) {}

    public function broadcastOn(): array
    {
        return [new Channel('inventory.alerts')];
    }

    public function broadcastAs(): string
    {
        return 'inventory.low_stock';
    }

    public function broadcastWith(): array
    {
        return [
            'inventory_id' => $this->inventory->id,
            'product_variant_id' => $this->inventory->product_variant_id,
            'quantity' => $this->inventory->quantity,
            'threshold' => $this->inventory->low_stock_threshold,
            'sku' => $this->inventory->variant?->sku,
        ];
    }
}
