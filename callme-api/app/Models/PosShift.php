<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PosShift extends Model
{
    use HasUuids;

    protected $fillable = [
        'cashier_id', 'cashier_name', 'opened_at', 'closed_at',
        'opening_cash', 'closing_cash', 'expected_cash', 'cash_difference',
        'total_sales', 'total_refunds', 'total_transactions',
        'notes', 'status',
    ];

    protected $casts = [
        'opened_at' => 'datetime',
        'closed_at' => 'datetime',
        'opening_cash' => 'decimal:2',
        'closing_cash' => 'decimal:2',
        'expected_cash' => 'decimal:2',
        'cash_difference' => 'decimal:2',
        'total_sales' => 'decimal:2',
        'total_refunds' => 'decimal:2',
        'total_transactions' => 'integer',
    ];

    public function transactions(): HasMany
    {
        return $this->hasMany(PosTransaction::class, 'shift_id');
    }

    public function scopeOpen($query)
    {
        return $query->where('status', 'open');
    }

    public function scopeClosed($query)
    {
        return $query->where('status', 'closed');
    }

    public function scopeForCashier($query, string $cashierId)
    {
        return $query->where('cashier_id', $cashierId);
    }

    public function getIsOpenAttribute(): bool
    {
        return $this->status === 'open';
    }
}
