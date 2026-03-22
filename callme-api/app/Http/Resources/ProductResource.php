<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->translate('name'),
            'slug' => $this->slug,
            'description' => $this->translate('description'),
            'short_description' => $this->translate('short_description'),
            'base_price' => $this->base_price,
            'sale_price' => $this->sale_price,
            'currency' => $this->currency,
            'is_on_sale' => $this->isOnSale,
            'discount_percentage' => $this->discountPercentage,
            'status' => $this->status,
            'is_featured' => $this->is_featured,
            'category' => new CategoryResource($this->whenLoaded('category')),
            'brand' => new BrandResource($this->whenLoaded('brand')),
            'images' => ProductImageResource::collection($this->whenLoaded('images')),
            'variants' => ProductVariantResource::collection($this->whenLoaded('variants')),
            'specifications' => $this->whenLoaded('specifications'),
            'tags' => $this->whenLoaded('tags'),
            'collections' => CollectionResource::collection($this->whenLoaded('collections')),
            'average_rating' => $this->averageRating,
            'review_count' => $this->reviewCount,
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
