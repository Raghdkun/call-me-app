<?php

use App\Models\Currency;
use App\Models\ExchangeRate;
use App\Services\CurrencyService;
use Illuminate\Support\Facades\Cache;

beforeEach(function () {
    $this->service = app(CurrencyService::class);
});

it('converts currency using exchange rate', function () {
    $usd = Currency::factory()->create(['code' => 'USD', 'is_base' => true]);
    $eur = Currency::factory()->create(['code' => 'EUR']);

    ExchangeRate::factory()->create([
        'base_currency_id' => $usd->id,
        'target_currency_id' => $eur->id,
        'rate' => 0.92,
        'is_active' => true,
    ]);
    Cache::flush();

    $result = $this->service->convert(100, 'USD', 'EUR');

    expect($result)->toHaveKey('converted')
        ->and($result['converted'])->toBe(92.0);
});

it('returns all rates for a base currency', function () {
    $usd = Currency::factory()->create(['code' => 'USD', 'is_base' => true]);
    $eur = Currency::factory()->create(['code' => 'EUR']);
    $syp = Currency::factory()->create(['code' => 'SYP']);

    ExchangeRate::factory()->create([
        'base_currency_id' => $usd->id,
        'target_currency_id' => $eur->id,
        'rate' => 0.92,
        'is_active' => true,
    ]);
    ExchangeRate::factory()->create([
        'base_currency_id' => $usd->id,
        'target_currency_id' => $syp->id,
        'rate' => 14500,
        'is_active' => true,
    ]);
    Cache::flush();

    $rates = $this->service->getAllRates('USD');

    expect($rates)->toHaveCount(2);
});
