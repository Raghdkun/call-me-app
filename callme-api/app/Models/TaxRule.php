<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class TaxRule extends Model
{
    use HasUuids;

    protected $fillable = [
        'name', 'country_code', 'state', 'tax_class',
        'rate', 'is_compound', 'priority', 'is_active',
    ];

    protected $casts = [
        'rate' => 'decimal:4',
        'is_compound' => 'boolean',
        'priority' => 'integer',
        'is_active' => 'boolean',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeForCountry($query, string $countryCode)
    {
        return $query->where('country_code', $countryCode);
    }

    public function scopeForTaxClass($query, string $taxClass)
    {
        return $query->where('tax_class', $taxClass);
    }

    public function getRatePercentageAttribute(): float
    {
        return $this->rate * 100;
    }
}
