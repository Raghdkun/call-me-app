<?php

namespace App\Events;

use App\Models\Inventory;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class InventoryUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public Inventory $inventory,
        public int $oldQuantity,
        public int $newQuantity
    ) {}

    public function broadcastOn(): array
    {
        return [new Channel('inventory')];
    }

    public function broadcastAs(): string
    {
        return 'inventory.updated';
    }

    public function broadcastWith(): array
    {
        return [
            'inventory_id' => $this->inventory->id,
            'product_variant_id' => $this->inventory->product_variant_id,
            'old_quantity' => $this->oldQuantity,
            'new_quantity' => $this->newQuantity,
            'is_low_stock' => $this->inventory->isLowStock,
        ];
    }
}
