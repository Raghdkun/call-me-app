<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExchangeRate extends Model
{
    use HasUuids, HasFactory;

    protected $fillable = [
        'base_currency_id', 'target_currency_id', 'rate',
        'buy_rate', 'sell_rate', 'source', 'source_name',
        'is_active', 'priority', 'valid_from', 'valid_until', 'updated_by',
    ];

    protected $casts = [
        'rate' => 'decimal:8',
        'buy_rate' => 'decimal:8',
        'sell_rate' => 'decimal:8',
        'is_active' => 'boolean',
        'priority' => 'integer',
        'valid_from' => 'datetime',
        'valid_until' => 'datetime',
    ];

    public function baseCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'base_currency_id');
    }

    public function targetCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'target_currency_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeValid($query)
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('valid_until')->orWhere('valid_until', '>=', now());
            });
    }

    public function scopeForPair($query, string $baseId, string $targetId)
    {
        return $query->where('base_currency_id', $baseId)
            ->where('target_currency_id', $targetId);
    }

    public function scopePreferred($query)
    {
        return $query->orderBy('priority', 'desc');
    }
}
