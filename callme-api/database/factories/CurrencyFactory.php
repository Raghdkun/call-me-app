<?php

namespace Database\Factories;

use App\Models\Currency;
use Illuminate\Database\Eloquent\Factories\Factory;

class CurrencyFactory extends Factory
{
    protected $model = Currency::class;

    public function definition(): array
    {
        $currencies = [
            ['code' => 'USD', 'name' => 'US Dollar', 'symbol' => '$'],
            ['code' => 'EUR', 'name' => 'Euro', 'symbol' => '€'],
            ['code' => 'GBP', 'name' => 'British Pound', 'symbol' => '£'],
            ['code' => 'SYP', 'name' => 'Syrian Pound', 'symbol' => 'ل.س'],
            ['code' => 'SAR', 'name' => 'Saudi Riyal', 'symbol' => 'ر.س'],
            ['code' => 'AED', 'name' => 'UAE Dirham', 'symbol' => 'د.إ'],
            ['code' => 'TRY', 'name' => 'Turkish Lira', 'symbol' => '₺'],
        ];
        $currency = fake()->randomElement($currencies);

        return [
            'code' => $currency['code'] . fake()->unique()->numberBetween(1, 999),
            'name' => $currency['name'],
            'symbol' => $currency['symbol'],
            'decimal_digits' => 2,
            'is_active' => true,
            'is_base' => false,
        ];
    }

    public function default(): static
    {
        return $this->state(fn () => ['is_base' => true]);
    }
}
