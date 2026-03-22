<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CartResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'item_count' => $this->itemCount,
            'total' => $this->total,
            'coupon_code' => $this->coupon_code,
            'discount_amount' => $this->discount_amount,
            'items' => CartItemResource::collection($this->whenLoaded('items')),
        ];
    }
}
