<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PageBlock extends Model
{
    use HasUuids;

    protected $fillable = [
        'page_id', 'type', 'content', 'settings',
        'sort_order', 'is_visible',
    ];

    protected $casts = [
        'content' => 'array',
        'settings' => 'array',
        'sort_order' => 'integer',
        'is_visible' => 'boolean',
    ];

    public function page(): BelongsTo
    {
        return $this->belongsTo(Page::class);
    }

    public function scopeVisible($query)
    {
        return $query->where('is_visible', true);
    }
}
