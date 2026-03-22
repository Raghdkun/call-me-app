<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExchangeRateHistory extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $table = 'exchange_rate_history';

    protected $fillable = [
        'base_currency_id', 'target_currency_id', 'rate',
        'buy_rate', 'sell_rate', 'source', 'recorded_at', 'metadata',
    ];

    protected $casts = [
        'rate' => 'decimal:8',
        'buy_rate' => 'decimal:8',
        'sell_rate' => 'decimal:8',
        'recorded_at' => 'datetime',
        'metadata' => 'array',
    ];

    public function baseCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'base_currency_id');
    }

    public function targetCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'target_currency_id');
    }
}
