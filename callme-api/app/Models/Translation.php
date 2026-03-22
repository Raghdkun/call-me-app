<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Translation extends Model
{
    use HasUuids;

    protected $fillable = [
        'translatable_type', 'translatable_id',
        'locale', 'field', 'value',
    ];

    public function translatable(): MorphTo
    {
        return $this->morphTo();
    }

    public function scopeForLocale($query, string $locale)
    {
        return $query->where('locale', $locale);
    }

    public function scopeForField($query, string $field)
    {
        return $query->where('field', $field);
    }
}
