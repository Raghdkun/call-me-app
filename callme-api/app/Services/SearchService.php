<?php

namespace App\Services;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;

class SearchService
{
    public function search(string $query, array $types = ['products', 'categories'], int $limit = 20): array
    {
        $results = [];

        if (in_array('products', $types)) {
            $results['products'] = Product::query()
                ->where('status', 'active')
                ->search($query)
                ->with(['images' => fn ($q) => $q->where('is_primary', true)])
                ->select('id', 'name', 'slug', 'price', 'compare_at_price')
                ->limit($limit)
                ->get();
        }

        if (in_array('categories', $types)) {
            $results['categories'] = Category::query()
                ->where('is_active', true)
                ->where('name', 'ilike', "%{$query}%")
                ->select('id', 'name', 'slug', 'image')
                ->limit(5)
                ->get();
        }

        if (in_array('brands', $types)) {
            $results['brands'] = Brand::query()
                ->where('is_active', true)
                ->where('name', 'ilike', "%{$query}%")
                ->select('id', 'name', 'slug', 'logo')
                ->limit(5)
                ->get();
        }

        return $results;
    }

    public function suggest(string $query, int $limit = 10): array
    {
        return Product::query()
            ->where('status', 'active')
            ->where('name', 'ilike', "%{$query}%")
            ->select('name', 'slug')
            ->limit($limit)
            ->pluck('name')
            ->toArray();
    }
}
