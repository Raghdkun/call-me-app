<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rating' => $this->rating,
            'title' => $this->title,
            'comment' => $this->comment,
            'status' => $this->status,
            'is_verified_purchase' => $this->is_verified_purchase,
            'customer' => [
                'id' => $this->whenLoaded('customer', fn () => $this->customer?->id),
                'first_name' => $this->whenLoaded('customer', fn () => $this->customer?->first_name),
            ],
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
