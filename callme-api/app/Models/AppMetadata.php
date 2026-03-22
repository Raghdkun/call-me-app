<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AppMetadata extends Model
{
    use HasUuids;

    protected $table = 'app_metadata';

    protected $fillable = [
        'app_id', 'app_name', 'app_short_name', 'description',
        'tagline', 'favicon_url', 'icon_192_url', 'icon_512_url',
        'apple_touch_icon_url', 'splash_screen_url', 'og_image_url',
        'theme_color', 'background_color', 'msapplication_tile_color',
        'manifest_extra', 'seo_title', 'seo_description', 'seo_keywords',
        'google_analytics_id', 'facebook_pixel_id',
        'custom_head_scripts', 'custom_body_scripts',
        'social_links', 'contact_info',
    ];

    protected $casts = [
        'manifest_extra' => 'array',
        'social_links' => 'array',
        'contact_info' => 'array',
    ];

    public function scopeForApp($query, string $appId)
    {
        return $query->where('app_id', $appId);
    }
}
