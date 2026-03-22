<?php

use App\Models\Coupon;

it('detects expired coupons', function () {
    $expired = Coupon::factory()->create([
        'expires_at' => now()->subDay(),
    ]);

    $valid = Coupon::factory()->create([
        'expires_at' => now()->addDay(),
    ]);

    expect($expired->isExpired)->toBeTrue()
        ->and($valid->isExpired)->toBeFalse();
});

it('detects usage limit reached', function () {
    $coupon = Coupon::factory()->create([
        'usage_limit' => 5,
        'used_count' => 5,
    ]);

    expect($coupon->isUsageLimitReached)->toBeTrue();
});

it('scopes to active coupons', function () {
    Coupon::factory()->create(['is_active' => true, 'expires_at' => now()->addMonth()]);
    Coupon::factory()->create(['is_active' => false]);
    Coupon::factory()->create(['is_active' => true, 'expires_at' => now()->subDay()]);

    $activeCoupons = Coupon::valid()->get();

    expect($activeCoupons)->toHaveCount(1);
});
