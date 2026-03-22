<?php

use App\Models\Product;
use App\Models\Category;
use App\Models\Brand;
use App\Models\ProductVariant;
use App\Models\ProductImage;
use App\Models\Review;

it('has correct fillable attributes', function () {
    $product = new Product();

    expect($product->getFillable())->toContain('name', 'slug', 'base_price', 'category_id');
});

it('belongs to a category', function () {
    $category = Category::factory()->create();
    $product = Product::factory()->create(['category_id' => $category->id]);

    expect($product->category)->toBeInstanceOf(Category::class)
        ->and($product->category->id)->toBe($category->id);
});

it('belongs to a brand', function () {
    $brand = Brand::factory()->create();
    $product = Product::factory()->create(['brand_id' => $brand->id]);

    expect($product->brand)->toBeInstanceOf(Brand::class)
        ->and($product->brand->id)->toBe($brand->id);
});

it('has many variants', function () {
    $product = Product::factory()->create();
    ProductVariant::factory()->count(3)->create(['product_id' => $product->id]);

    expect($product->variants)->toHaveCount(3);
});

it('calculates is_on_sale correctly', function () {
    $product = Product::factory()->create([
        'base_price' => 100,
        'sale_price' => 80,
    ]);

    expect($product->isOnSale)->toBeTrue();
});

it('calculates discount percentage', function () {
    $product = Product::factory()->create([
        'base_price' => 100,
        'sale_price' => 75,
    ]);

    expect($product->discountPercentage)->toBe(25.0);
});

it('returns zero discount when no sale', function () {
    $product = Product::factory()->create([
        'base_price' => 100,
        'sale_price' => null,
    ]);

    expect($product->discountPercentage)->toBe(0.0);
});

it('scopes to active products', function () {
    Product::factory()->create(['status' => 'active']);
    Product::factory()->create(['status' => 'draft']);
    Product::factory()->create(['status' => 'active']);

    expect(Product::where('status', 'active')->count())->toBe(2);
});
