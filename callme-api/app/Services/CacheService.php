<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;

class CacheService
{
    private string $prefix = 'callme';

    public function get(string $resource, string $id, ?string $locale = null): mixed
    {
        return Cache::get($this->key($resource, $id, $locale));
    }

    public function put(string $resource, string $id, mixed $value, ?int $ttl = null, ?string $locale = null): void
    {
        $key = $this->key($resource, $id, $locale);

        if ($ttl === null) {
            Cache::forever($key, $value);
        } else {
            Cache::put($key, $value, now()->addSeconds($ttl));
        }
    }

    public function forget(string $resource, string $id, ?string $locale = null): void
    {
        if ($locale) {
            Cache::forget($this->key($resource, $id, $locale));
        } else {
            // Clear for all common locales
            Cache::forget($this->key($resource, $id));
            foreach (['en', 'ar'] as $loc) {
                Cache::forget($this->key($resource, $id, $loc));
            }
        }
    }

    public function remember(string $resource, string $id, int $ttl, callable $callback, ?string $locale = null): mixed
    {
        return Cache::remember(
            $this->key($resource, $id, $locale),
            now()->addSeconds($ttl),
            $callback
        );
    }

    public function rememberForever(string $resource, string $id, callable $callback, ?string $locale = null): mixed
    {
        return Cache::rememberForever($this->key($resource, $id, $locale), $callback);
    }

    public function flush(string $pattern = '*'): void
    {
        // Redis SCAN-based pattern deletion
        if (config('cache.default') === 'redis') {
            $redis = Cache::getRedis();
            $prefix = config('cache.prefix') . ':' . $this->prefix . ':' . $pattern;

            $iterator = null;
            do {
                $keys = $redis->scan($iterator, ['MATCH' => $prefix, 'COUNT' => 100]);
                if ($keys) {
                    $redis->del($keys);
                }
            } while ($iterator > 0);
        }
    }

    private function key(string $resource, string $id, ?string $locale = null): string
    {
        $key = "{$this->prefix}:{$resource}:{$id}";
        if ($locale) {
            $key .= ":{$locale}";
        }
        return $key;
    }
}
