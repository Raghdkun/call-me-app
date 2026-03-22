<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FeatureToggle extends Model
{
    use HasUuids, HasFactory;

    protected $fillable = [
        'key', 'name', 'description', 'is_enabled',
        'group_name', 'config', 'target_apps', 'sort_order', 'updated_by',
    ];

    protected $casts = [
        'is_enabled' => 'boolean',
        'config' => 'array',
        'target_apps' => 'array',
        'sort_order' => 'integer',
    ];

    public function scopeEnabled($query)
    {
        return $query->where('is_enabled', true);
    }

    public function scopeForGroup($query, string $group)
    {
        return $query->where('group_name', $group);
    }

    public function scopeForApp($query, string $app)
    {
        return $query->whereJsonContains('target_apps', $app);
    }

    /**
     * Get a specific config value.
     */
    public function getConfigValue(string $key, $default = null)
    {
        return data_get($this->config, $key, $default);
    }
}
