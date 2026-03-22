<?php

namespace App\Observers;

use App\Events\ProductUpdated;
use App\Models\Product;
use App\Services\CacheService;

class ProductObserver
{
    public function __construct(
        private CacheService $cacheService
    ) {}

    public function created(Product $product): void
    {
        $this->cacheService->forget('product', $product->slug);
        $this->cacheService->flush('products:*');
    }

    public function updated(Product $product): void
    {
        $this->cacheService->forget('product', $product->slug);
        $this->cacheService->forget('product', $product->id);
        $this->cacheService->flush('products:*');

        event(new ProductUpdated($product));
    }

    public function deleted(Product $product): void
    {
        $this->cacheService->forget('product', $product->slug);
        $this->cacheService->forget('product', $product->id);
        $this->cacheService->flush('products:*');
    }
}
