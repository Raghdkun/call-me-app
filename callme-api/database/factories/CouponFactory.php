<?php

namespace Database\Factories;

use App\Models\Coupon;
use Illuminate\Database\Eloquent\Factories\Factory;

class CouponFactory extends Factory
{
    protected $model = Coupon::class;

    public function definition(): array
    {
        return [
            'code' => strtoupper(fake()->unique()->bothify('CPNX-####')),
            'type' => fake()->randomElement(['percentage', 'fixed']),
            'value' => fake()->randomFloat(2, 5, 50),
            'minimum_order_amount' => fake()->optional()->randomFloat(2, 20, 100),
            'maximum_discount_amount' => fake()->optional()->randomFloat(2, 10, 50),
            'usage_limit' => fake()->optional()->numberBetween(10, 1000),
            'used_count' => 0,
            'usage_limit_per_user' => fake()->numberBetween(1, 5),
            'starts_at' => now()->subDay(),
            'expires_at' => now()->addMonth(),
            'is_active' => true,
        ];
    }

    public function expired(): static
    {
        return $this->state(fn () => ['expires_at' => now()->subDay()]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}
