<?php

namespace App\Observers;

use App\Events\InventoryUpdated;
use App\Events\LowStockAlert;
use App\Models\Inventory;

class InventoryObserver
{
    public function updated(Inventory $inventory): void
    {
        if ($inventory->isDirty('quantity')) {
            $oldQuantity = $inventory->getOriginal('quantity');
            $newQuantity = $inventory->quantity;

            event(new InventoryUpdated($inventory, $oldQuantity, $newQuantity));

            if ($inventory->track_inventory && $inventory->isLowStock && $oldQuantity > $inventory->low_stock_threshold) {
                event(new LowStockAlert($inventory));
            }
        }
    }
}
