<?php

namespace App\Console\Commands;

use App\Events\LowStockAlert;
use App\Models\Inventory;
use Illuminate\Console\Command;

class CheckLowStockCommand extends Command
{
    protected $signature = 'inventory:check-low-stock';
    protected $description = 'Check inventory levels and alert on low stock items';

    public function handle(): int
    {
        $lowStockItems = Inventory::where('track_inventory', true)
            ->whereRaw('quantity - reserved_quantity <= low_stock_threshold')
            ->with('productVariant.product')
            ->get();

        if ($lowStockItems->isEmpty()) {
            $this->info('No low stock items found.');
            return self::SUCCESS;
        }

        $this->warn("Found {$lowStockItems->count()} low stock items:");

        foreach ($lowStockItems as $item) {
            $productName = $item->productVariant?->product?->name ?? 'Unknown';
            $sku = $item->productVariant?->sku ?? 'N/A';
            $available = $item->quantity - $item->reserved_quantity;

            $this->line("  - {$productName} (SKU: {$sku}): {$available} available (threshold: {$item->low_stock_threshold})");

            event(new LowStockAlert($item));
        }

        $this->info('Low stock alerts dispatched.');

        return self::SUCCESS;
    }
}
