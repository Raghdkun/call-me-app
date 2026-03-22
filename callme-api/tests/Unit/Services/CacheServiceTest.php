<?php

use App\Services\CacheService;
use Illuminate\Support\Facades\Cache;

beforeEach(function () {
    $this->service = app(CacheService::class);
    Cache::flush();
});

it('stores and retrieves cached value', function () {
    $this->service->put('product', '123', ['name' => 'Test'], 60);
    $result = $this->service->get('product', '123');

    expect($result)->toBe(['name' => 'Test']);
});

it('returns null for missing key', function () {
    $result = $this->service->get('product', 'nonexistent');

    expect($result)->toBeNull();
});

it('forgets a cached value', function () {
    $this->service->put('product', '123', 'data', 60);
    $this->service->forget('product', '123');

    expect($this->service->get('product', '123'))->toBeNull();
});

it('remembers a value using callback', function () {
    $callCount = 0;
    $callback = function () use (&$callCount) {
        $callCount++;
        return 'computed_value';
    };

    $first = $this->service->remember('item', '1', 60, $callback);
    $second = $this->service->remember('item', '1', 60, $callback);

    expect($first)->toBe('computed_value')
        ->and($second)->toBe('computed_value')
        ->and($callCount)->toBe(1);
});
