<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use HasUuids, HasFactory, SoftDeletes;

    protected $fillable = [
        'order_number', 'customer_id', 'shipping_address_id',
        'billing_address_id', 'status', 'payment_method', 'payment_status',
        'source', 'subtotal', 'discount_amount', 'shipping_amount',
        'tax_amount', 'total', 'currency', 'coupon_id', 'coupon_code',
        'shipping_method', 'tracking_number', 'tracking_url',
        'notes', 'customer_notes', 'ip_address', 'user_agent',
        'metadata', 'confirmed_at', 'shipped_at', 'delivered_at', 'cancelled_at',
    ];

    protected $casts = [
        'subtotal' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'shipping_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'total' => 'decimal:2',
        'metadata' => 'array',
        'confirmed_at' => 'datetime',
        'shipped_at' => 'datetime',
        'delivered_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function shippingAddress(): BelongsTo
    {
        return $this->belongsTo(Address::class, 'shipping_address_id');
    }

    public function billingAddress(): BelongsTo
    {
        return $this->belongsTo(Address::class, 'billing_address_id');
    }

    public function coupon(): BelongsTo
    {
        return $this->belongsTo(Coupon::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('created_at', 'desc');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }

    public function refunds(): HasMany
    {
        return $this->hasMany(Refund::class);
    }

    public function posTransactions(): HasMany
    {
        return $this->hasMany(PosTransaction::class);
    }

    // Scopes
    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeBySource($query, string $source)
    {
        return $query->where('source', $source);
    }

    public function scopePaid($query)
    {
        return $query->where('payment_status', 'paid');
    }

    public function scopeRecent($query)
    {
        return $query->orderBy('created_at', 'desc');
    }

    // Helpers
    public static function generateOrderNumber(): string
    {
        $prefix = config('callme.orders.prefix', 'CM');
        $datePart = now()->format('ymd');
        $random = str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT);
        $number = "{$prefix}-{$datePart}-{$random}";

        // Ensure uniqueness
        while (static::withTrashed()->where('order_number', $number)->exists()) {
            $random = str_pad((string) random_int(1, 999999), 6, '0', STR_PAD_LEFT);
            $number = "{$prefix}-{$datePart}-{$random}";
        }

        return $number;
    }

    public function getIsCancellableAttribute(): bool
    {
        return in_array($this->status, ['pending', 'confirmed']);
    }
}
