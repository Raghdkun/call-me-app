<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductListResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->translate('name'),
            'slug' => $this->slug,
            'base_price' => $this->base_price,
            'sale_price' => $this->sale_price,
            'currency' => $this->currency,
            'is_on_sale' => $this->isOnSale,
            'discount_percentage' => $this->discountPercentage,
            'is_featured' => $this->is_featured,
            'status' => $this->status,
            'primary_image' => $this->whenLoaded('images', fn () =>
                $this->images->firstWhere('is_primary', true)?->image_url
            ),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'brand' => new BrandResource($this->whenLoaded('brand')),
            'average_rating' => $this->averageRating,
            'review_count' => $this->reviewCount,
        ];
    }
}
