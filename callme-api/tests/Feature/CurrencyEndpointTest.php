<?php

use App\Models\Currency;
use App\Models\ExchangeRate;

it('lists active currencies', function () {
    Currency::factory()->count(3)->create(['is_active' => true]);

    $response = $this->getJson('/api/v1/currencies');

    $response->assertStatus(200);
});

it('converts currency', function () {
    $usd = Currency::factory()->create(['code' => 'USD', 'is_base' => true, 'is_active' => true]);
    $eur = Currency::factory()->create(['code' => 'EUR', 'is_active' => true]);
    ExchangeRate::factory()->create([
        'base_currency_id' => $usd->id,
        'target_currency_id' => $eur->id,
        'rate' => 0.92,
        'is_active' => true,
    ]);

    $response = $this->getJson('/api/v1/currencies/convert?amount=100&from=USD&to=EUR');

    $response->assertStatus(200);
});
