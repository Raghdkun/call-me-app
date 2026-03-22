<?php

use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use App\Models\ProductVariant;
use App\Models\ProductImage;

it('lists products', function () {
    Product::factory()->count(3)->create(['status' => 'active']);

    $response = $this->getJson('/api/v1/products');

    $response->assertStatus(200)
        ->assertJsonStructure([
            'success',
            'data',
            'meta',
        ]);
});

it('shows a product by slug', function () {
    $product = Product::factory()->create([
        'status' => 'active',
        'slug' => 'test-product',
    ]);
    ProductVariant::factory()->create(['product_id' => $product->id]);
    ProductImage::factory()->create(['product_id' => $product->id, 'is_primary' => true]);

    $response = $this->getJson('/api/v1/products/test-product');

    $response->assertStatus(200)
        ->assertJsonPath('data.slug', 'test-product');
});

it('returns 404 for non-existent product', function () {
    $response = $this->getJson('/api/v1/products/non-existent-slug');

    $response->assertStatus(404);
});

it('filters products by category', function () {
    $category = Category::factory()->create();
    Product::factory()->count(2)->create(['category_id' => $category->id, 'status' => 'active']);
    Product::factory()->create(['status' => 'active']);

    $response = $this->getJson("/api/v1/products?filter[category_id]={$category->id}");

    $response->assertStatus(200);
});

it('filters products by brand', function () {
    $brand = Brand::factory()->create();
    Product::factory()->count(2)->create(['brand_id' => $brand->id, 'status' => 'active']);

    $response = $this->getJson("/api/v1/products?filter[brand_id]={$brand->id}");

    $response->assertStatus(200);
});
