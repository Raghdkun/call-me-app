<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_variant_id' => $this->product_variant_id,
            'quantity' => $this->quantity,
            'unit_price' => $this->unit_price,
            'total_price' => $this->totalPrice,
            'variant' => new ProductVariantResource($this->whenLoaded('variant')),
            'product' => new ProductListResource($this->whenLoaded('variant.product')),
        ];
    }
}
