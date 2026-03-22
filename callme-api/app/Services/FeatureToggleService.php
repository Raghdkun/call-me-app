<?php

namespace App\Services;

use App\Models\FeatureToggle;
use Illuminate\Support\Facades\Cache;

class FeatureToggleService
{
    public function isEnabled(string $key): bool
    {
        return Cache::remember(
            "feature:{$key}",
            now()->addHours(1),
            fn () => FeatureToggle::where('key', $key)->value('is_enabled') ?? false
        );
    }

    public function getConfig(string $key): array
    {
        $feature = Cache::remember(
            "feature_config:{$key}",
            now()->addHours(1),
            fn () => FeatureToggle::where('key', $key)->first()
        );

        return $feature?->config ?? [];
    }

    public function getAll(?string $app = null): array
    {
        $cacheKey = "features:all:" . ($app ?? 'global');

        return Cache::remember($cacheKey, now()->addHours(1), function () use ($app) {
            $features = FeatureToggle::when($app, function ($q) use ($app) {
                $q->whereJsonContains('target_apps', $app);
            })->get();

            return $features->mapWithKeys(fn ($f) => [
                $f->key => ['enabled' => $f->is_enabled, 'config' => $f->config ?? (object) []]
            ])->toArray();
        });
    }

    public function toggle(string $key, bool $enabled, ?array $config = null): FeatureToggle
    {
        $feature = FeatureToggle::where('key', $key)->firstOrFail();

        $data = ['is_enabled' => $enabled];
        if ($config !== null) {
            $data['config'] = $config;
        }

        $feature->update($data);

        $this->clearCache($key);

        return $feature->fresh();
    }

    public function bulkUpdate(array $updates): void
    {
        foreach ($updates as $update) {
            $this->toggle(
                $update['key'],
                $update['is_enabled'],
                $update['config'] ?? null
            );
        }
    }

    public function reset(string $key): FeatureToggle
    {
        $feature = FeatureToggle::where('key', $key)->firstOrFail();

        $feature->update([
            'is_enabled' => false,
            'config' => null,
        ]);

        $this->clearCache($key);

        return $feature->fresh();
    }

    private function clearCache(string $key): void
    {
        Cache::forget("feature:{$key}");
        Cache::forget("feature_config:{$key}");
        Cache::forget('features:all:global');

        $apps = ['web', 'dashboard', 'pos', 'mobile'];
        foreach ($apps as $app) {
            Cache::forget("features:all:{$app}");
        }
    }
}
