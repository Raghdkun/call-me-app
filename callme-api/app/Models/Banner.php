<?php

namespace App\Models;

use App\Traits\Translatable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Banner extends Model
{
    use HasUuids, HasFactory, SoftDeletes, Translatable;

    protected $fillable = [
        'title', 'subtitle', 'image_url', 'mobile_image_url',
        'link_url', 'link_text', 'position', 'background_color',
        'text_color', 'is_active', 'starts_at', 'ends_at',
        'sort_order', 'target_apps',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'sort_order' => 'integer',
        'target_apps' => 'array',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true)
            ->where(function ($q) {
                $q->whereNull('starts_at')->orWhere('starts_at', '<=', now());
            })
            ->where(function ($q) {
                $q->whereNull('ends_at')->orWhere('ends_at', '>=', now());
            });
    }

    public function scopeForPosition($query, string $position)
    {
        return $query->where('position', $position);
    }

    public function scopeForApp($query, string $app)
    {
        return $query->whereJsonContains('target_apps', $app);
    }

    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order');
    }
}
