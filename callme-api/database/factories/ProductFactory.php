<?php

namespace Database\Factories;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->words(3, true);
        return [
            'name' => $name,
            'slug' => Str::slug($name) . '-' . fake()->unique()->numberBetween(1000, 9999),
            'description' => fake()->paragraph(),
            'short_description' => fake()->sentence(),
            'base_price' => fake()->randomFloat(2, 10, 1000),
            'sale_price' => fake()->optional(0.3)->randomFloat(2, 5, 500),
            'currency' => 'USD',
            'status' => fake()->randomElement(['active', 'draft', 'archived']),
            'is_featured' => fake()->boolean(20),
            'category_id' => Category::factory(),
            'brand_id' => Brand::factory(),
        ];
    }

    public function active(): static
    {
        return $this->state(fn () => ['status' => 'active']);
    }

    public function featured(): static
    {
        return $this->state(fn () => ['is_featured' => true]);
    }

    public function onSale(): static
    {
        return $this->state(fn (array $attributes) => [
            'sale_price' => $attributes['base_price'] * 0.8,
        ]);
    }
}
