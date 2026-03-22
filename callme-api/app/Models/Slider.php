<?php

namespace App\Models;

use App\Traits\Translatable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Slider extends Model
{
    use HasUuids, HasFactory, SoftDeletes, Translatable;

    protected $fillable = [
        'name', 'slug', 'position', 'autoplay',
        'autoplay_speed', 'is_active', 'target_apps',
    ];

    protected $casts = [
        'autoplay' => 'boolean',
        'autoplay_speed' => 'integer',
        'is_active' => 'boolean',
        'target_apps' => 'array',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(SliderItem::class)->orderBy('sort_order');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeForPosition($query, string $position)
    {
        return $query->where('position', $position);
    }

    public function scopeForApp($query, string $app)
    {
        return $query->whereJsonContains('target_apps', $app);
    }
}
