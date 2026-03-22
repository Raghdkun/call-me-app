<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ThemeConfig extends Model
{
    use HasUuids;

    protected $fillable = ['app_id', 'config', 'is_active'];

    protected $casts = [
        'config' => 'array',
        'is_active' => 'boolean',
    ];

    public function scopeForApp($query, string $appId)
    {
        return $query->where('app_id', $appId);
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
