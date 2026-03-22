<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Currency extends Model
{
    use HasUuids, HasFactory;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'code', 'name', 'name_ar', 'symbol', 'symbol_native',
        'decimal_digits', 'rounding', 'is_base', 'is_active',
        'position', 'thousands_separator', 'decimal_separator',
        'space_between', 'sort_order',
    ];

    protected $casts = [
        'decimal_digits' => 'integer',
        'rounding' => 'decimal:4',
        'is_base' => 'boolean',
        'is_active' => 'boolean',
        'space_between' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function exchangeRatesAsBase(): HasMany
    {
        return $this->hasMany(ExchangeRate::class, 'base_currency_id');
    }

    public function exchangeRatesAsTarget(): HasMany
    {
        return $this->hasMany(ExchangeRate::class, 'target_currency_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeBase($query)
    {
        return $query->where('is_base', true);
    }

    /**
     * Format an amount according to this currency's rules.
     */
    public function format(float $amount): string
    {
        $formatted = number_format(
            $amount,
            $this->decimal_digits,
            $this->decimal_separator,
            $this->thousands_separator
        );

        $space = $this->space_between ? ' ' : '';

        return $this->position === 'before'
            ? "{$this->symbol}{$space}{$formatted}"
            : "{$formatted}{$space}{$this->symbol}";
    }
}
