<?php

namespace App\Providers;

use App\Models\Inventory;
use App\Models\Order;
use App\Models\Product;
use App\Observers\InventoryObserver;
use App\Observers\OrderObserver;
use App\Observers\ProductObserver;
use Illuminate\Support\ServiceProvider;

class ObserverServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Product::observe(ProductObserver::class);
        Order::observe(OrderObserver::class);
        Inventory::observe(InventoryObserver::class);
    }
}
