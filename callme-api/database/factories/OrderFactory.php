<?php

namespace Database\Factories;

use App\Models\Customer;
use App\Models\Order;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 20, 2000);
        return [
            'order_number' => Order::generateOrderNumber(),
            'customer_id' => Customer::factory(),
            'status' => fake()->randomElement(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
            'currency' => 'USD',
            'subtotal' => $subtotal,
            'discount_amount' => 0,
            'shipping_amount' => fake()->randomFloat(2, 0, 20),
            'tax_amount' => 0,
            'total' => $subtotal,
            'payment_method' => fake()->randomElement(['cod', 'stripe']),
            'payment_status' => fake()->randomElement(['pending', 'paid', 'failed']),
            'source' => 'web',
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => ['status' => 'pending']);
    }

    public function completed(): static
    {
        return $this->state(fn () => ['status' => 'completed', 'payment_status' => 'paid']);
    }
}
