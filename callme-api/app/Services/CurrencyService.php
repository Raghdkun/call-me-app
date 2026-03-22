<?php

namespace App\Services;

use App\Models\Currency;
use App\Models\CurrencyConversion;
use App\Models\ExchangeRate;
use App\Models\ExchangeRateHistory;
use Illuminate\Support\Facades\Cache;

class CurrencyService
{
    public function convert(
        float $amount,
        string $from,
        string $to,
        string $source = 'market',
        ?string $orderId = null
    ): array {
        if ($from === $to) {
            return [
                'converted' => $amount,
                'rate' => 1.0,
                'source' => $source,
            ];
        }

        $rate = $this->getRate($from, $to, $source);
        $converted = $this->applyConversion($amount, $rate, $to);

        CurrencyConversion::create([
            'order_id' => $orderId,
            'from_currency_id' => Currency::where('code', $from)->value('id'),
            'to_currency_id' => Currency::where('code', $to)->value('id'),
            'original_amount' => $amount,
            'converted_amount' => $converted,
            'rate_used' => $rate->rate,
            'rate_source' => $rate->source,
            'conversion_type' => $orderId ? 'order' : 'display',
        ]);

        return [
            'converted' => $converted,
            'rate' => $rate->rate,
            'buy_rate' => $rate->buy_rate,
            'sell_rate' => $rate->sell_rate,
            'source' => $rate->source,
            'source_name' => $rate->source_name,
            'inverse_rate' => $rate->rate > 0 ? round(1 / $rate->rate, 8) : 0,
        ];
    }

    public function getRate(string $from, string $to, string $source = 'best'): ExchangeRate
    {
        $cacheKey = "exchange_rate:{$from}:{$to}:{$source}";

        return Cache::remember($cacheKey, 300, function () use ($from, $to, $source) {
            $query = ExchangeRate::query()
                ->whereHas('baseCurrency', fn ($q) => $q->where('code', $from))
                ->whereHas('targetCurrency', fn ($q) => $q->where('code', $to))
                ->where('is_active', true)
                ->where(function ($q) {
                    $q->whereNull('valid_until')
                      ->orWhere('valid_until', '>', now());
                });

            if ($source !== 'best') {
                $query->where('source', $source);
            }

            return $query->orderByDesc('priority')->firstOrFail();
        });
    }

    public function getAllRates(?string $base = null): array
    {
        $base ??= $this->getBaseCurrency()->code;

        return Cache::remember("exchange_rates:all:{$base}", 300, function () use ($base) {
            return ExchangeRate::with(['baseCurrency', 'targetCurrency'])
                ->whereHas('baseCurrency', fn ($q) => $q->where('code', $base))
                ->where('is_active', true)
                ->orderByDesc('priority')
                ->get()
                ->groupBy('targetCurrency.code')
                ->map(fn ($rates) => [
                    'rate' => $rates->first()->rate,
                    'buy_rate' => $rates->first()->buy_rate,
                    'sell_rate' => $rates->first()->sell_rate,
                    'sources' => $rates->map(fn ($r) => [
                        'source' => $r->source,
                        'name' => $r->source_name,
                        'rate' => $r->rate,
                    ])->values(),
                ])
                ->toArray();
        });
    }

    public function recordRateSnapshot(): int
    {
        $activeRates = ExchangeRate::where('is_active', true)->get();

        foreach ($activeRates as $rate) {
            ExchangeRateHistory::create([
                'base_currency_id' => $rate->base_currency_id,
                'target_currency_id' => $rate->target_currency_id,
                'rate' => $rate->rate,
                'buy_rate' => $rate->buy_rate,
                'sell_rate' => $rate->sell_rate,
                'source' => $rate->source,
                'recorded_at' => now(),
            ]);
        }

        return $activeRates->count();
    }

    public function getRateHistory(
        string $base,
        string $target,
        string $period = '30d',
        string $granularity = 'daily'
    ): array {
        $from = match ($period) {
            '7d' => now()->subDays(7),
            '30d' => now()->subDays(30),
            '90d' => now()->subDays(90),
            '1y' => now()->subYear(),
            default => now()->subDays(30),
        };

        $points = ExchangeRateHistory::query()
            ->whereHas('baseCurrency', fn ($q) => $q->where('code', $base))
            ->whereHas('targetCurrency', fn ($q) => $q->where('code', $target))
            ->where('recorded_at', '>=', $from)
            ->orderBy('recorded_at')
            ->get();

        return [
            'base' => $base,
            'target' => $target,
            'period' => $period,
            'current_rate' => $points->last()?->rate,
            'min_rate' => $points->min('rate'),
            'max_rate' => $points->max('rate'),
            'avg_rate' => $points->count() ? round($points->avg('rate'), 4) : null,
            'change_percent' => $this->calcChangePercent($points),
            'points' => $points->map(fn ($p) => [
                'date' => $p->recorded_at->toDateString(),
                'rate' => $p->rate,
                'buy' => $p->buy_rate,
                'sell' => $p->sell_rate,
            ])->values()->toArray(),
        ];
    }

    public function getBaseCurrency(): Currency
    {
        return Cache::rememberForever('base_currency', fn () =>
            Currency::where('is_base', true)->firstOrFail()
        );
    }

    public function clearRateCache(string $from, string $to): void
    {
        $sources = ['best', 'market', 'central_bank', 'api', 'manual'];
        foreach ($sources as $source) {
            Cache::forget("exchange_rate:{$from}:{$to}:{$source}");
        }
        Cache::forget("exchange_rates:all:{$from}");
    }

    private function applyConversion(float $amount, ExchangeRate $rate, string $toCurrency): float
    {
        $currency = Currency::where('code', $toCurrency)->first();
        $converted = $amount * $rate->rate;

        return round($converted, $currency?->decimal_digits ?? 2);
    }

    private function calcChangePercent($points): float
    {
        if ($points->count() < 2) {
            return 0;
        }
        $first = $points->first()->rate;
        $last = $points->last()->rate;

        return $first > 0 ? round((($last - $first) / $first) * 100, 2) : 0;
    }
}
