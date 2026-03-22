<?php

namespace Database\Factories;

use App\Models\Currency;
use App\Models\ExchangeRate;
use Illuminate\Database\Eloquent\Factories\Factory;

class ExchangeRateFactory extends Factory
{
    protected $model = ExchangeRate::class;

    public function definition(): array
    {
        return [
            'base_currency_id' => Currency::factory(),
            'target_currency_id' => Currency::factory(),
            'rate' => fake()->randomFloat(6, 0.01, 50000),
            'source' => 'market',
            'is_active' => true,
            'valid_from' => now(),
            'valid_until' => now()->addYear(),
        ];
    }
}
