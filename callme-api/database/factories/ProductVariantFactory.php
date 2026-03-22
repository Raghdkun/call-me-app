<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Database\Eloquent\Factories\Factory;

class ProductVariantFactory extends Factory
{
    protected $model = ProductVariant::class;

    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'name' => fake()->randomElement(['Default', 'Small', 'Medium', 'Large', '64GB', '128GB', '256GB']),
            'sku' => strtoupper(fake()->unique()->bothify('CM-???-####')),
            'barcode' => fake()->optional()->ean13(),
            'price' => fake()->randomFloat(2, 10, 1000),
            'cost_price' => fake()->randomFloat(2, 5, 500),
            'weight' => fake()->optional()->randomFloat(2, 0.1, 10),
            'is_active' => true,
            'options' => [],
        ];
    }
}
