<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SliderItem extends Model
{
    use HasUuids;

    protected $fillable = [
        'slider_id', 'title', 'subtitle', 'description',
        'image_url', 'mobile_image_url', 'video_url',
        'link_url', 'link_text', 'text_position', 'text_color',
        'overlay_color', 'is_active', 'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];

    public function slider(): BelongsTo
    {
        return $this->belongsTo(Slider::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
