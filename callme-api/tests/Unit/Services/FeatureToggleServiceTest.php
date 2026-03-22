<?php

use App\Models\FeatureToggle;
use App\Services\FeatureToggleService;
use Illuminate\Support\Facades\Cache;

beforeEach(function () {
    $this->service = app(FeatureToggleService::class);
});

it('returns true when feature is enabled', function () {
    FeatureToggle::factory()->create([
        'key' => 'test_feature',
        'name' => 'Test Feature',
        'is_enabled' => true,
    ]);
    Cache::flush();

    expect($this->service->isEnabled('test_feature'))->toBeTrue();
});

it('returns false when feature is disabled', function () {
    FeatureToggle::factory()->create([
        'key' => 'test_feature',
        'name' => 'Test Feature',
        'is_enabled' => false,
    ]);
    Cache::flush();

    expect($this->service->isEnabled('test_feature'))->toBeFalse();
});

it('returns false for non-existent feature', function () {
    expect($this->service->isEnabled('nonexistent'))->toBeFalse();
});

it('can toggle a feature', function () {
    FeatureToggle::factory()->create([
        'key' => 'toggle_test',
        'name' => 'Toggle Test',
        'is_enabled' => false,
    ]);

    $this->service->toggle('toggle_test', true);
    Cache::flush();

    expect($this->service->isEnabled('toggle_test'))->toBeTrue();
});

it('returns all features', function () {
    FeatureToggle::factory()->count(3)->create();

    $features = $this->service->getAll();

    expect($features)->toHaveCount(3);
});

it('filters features by app', function () {
    FeatureToggle::factory()->create([
        'key' => 'mobile_feature',
        'name' => 'Mobile Feature',
        'target_apps' => ['mobile'],
    ]);
    FeatureToggle::factory()->create([
        'key' => 'web_feature',
        'name' => 'Web Feature',
        'target_apps' => ['web'],
    ]);

    $mobileFeatures = $this->service->getAll('mobile');

    expect(array_keys($mobileFeatures))->toContain('mobile_feature');
});
