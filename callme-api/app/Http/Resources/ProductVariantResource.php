<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductVariantResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'sku' => $this->sku,
            'barcode' => $this->barcode,
            'price' => $this->price,
            'compare_at_price' => $this->compare_at_price,
            'cost_price' => $this->when($request->attributes->get('roles') && in_array('admin', $request->attributes->get('roles', [])), $this->cost_price),
            'weight' => $this->weight,
            'is_active' => $this->is_active,
            'options' => $this->options,
            'in_stock' => $this->inStock,
            'available_quantity' => $this->availableQuantity,
        ];
    }
}
