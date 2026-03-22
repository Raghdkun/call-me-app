<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CurrencyConversion extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'order_id', 'from_currency_id', 'to_currency_id',
        'original_amount', 'converted_amount', 'rate_used',
        'rate_source', 'conversion_type',
    ];

    protected $casts = [
        'original_amount' => 'decimal:4',
        'converted_amount' => 'decimal:4',
        'rate_used' => 'decimal:8',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function fromCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'from_currency_id');
    }

    public function toCurrency(): BelongsTo
    {
        return $this->belongsTo(Currency::class, 'to_currency_id');
    }
}
