<?php

namespace App\Jobs;

use App\Events\InventoryUpdated;
use App\Models\Inventory;
use App\Services\NatsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SyncInventory implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public string $variantId,
        public int $quantityChange,
        public string $reason,
        public string $type = 'adjustment'
    ) {}

    public function handle(NatsService $natsService): void
    {
        $inventory = Inventory::where('product_variant_id', $this->variantId)->first();
        if (!$inventory) {
            Log::warning('Inventory not found for sync', ['variant_id' => $this->variantId]);
            return;
        }

        $oldQuantity = $inventory->quantity;
        $inventory->increment('quantity', $this->quantityChange);

        event(new InventoryUpdated($inventory->fresh(), $oldQuantity, $inventory->fresh()->quantity));

        $natsService->publish('inventory.updated', [
            'product_variant_id' => $this->variantId,
            'old_quantity' => $oldQuantity,
            'new_quantity' => $inventory->fresh()->quantity,
            'change' => $this->quantityChange,
        ]);

        Log::info('Inventory synced', [
            'variant_id' => $this->variantId,
            'change' => $this->quantityChange,
        ]);
    }
}
