<?php

namespace App\Traits;

use App\Models\Translation;
use Illuminate\Database\Eloquent\Relations\MorphMany;

trait Translatable
{
    /**
     * Get all translations for this model.
     */
    public function translations(): MorphMany
    {
        return $this->morphMany(Translation::class, 'translatable');
    }

    /**
     * Get translated value for a field.
     */
    public function translate(string $field, ?string $locale = null): string
    {
        $locale = $locale ?? app()->getLocale();

        // If requesting the default locale, return the original field
        if ($locale === config('app.fallback_locale')) {
            return $this->getAttribute($field) ?? '';
        }

        // Look up translation
        $translation = $this->translations
            ->where('locale', $locale)
            ->where('field', $field)
            ->first();

        return $translation?->value ?? $this->getAttribute($field) ?? '';
    }

    /**
     * Set a translation for a field and locale.
     */
    public function setTranslation(string $field, string $locale, string $value): void
    {
        $this->translations()->updateOrCreate(
            ['locale' => $locale, 'field' => $field],
            ['value' => $value]
        );
    }

    /**
     * Set multiple translations at once.
     */
    public function setTranslations(string $locale, array $fields): void
    {
        foreach ($fields as $field => $value) {
            $this->setTranslation($field, $locale, $value);
        }
    }

    /**
     * Get all translations for a specific locale.
     */
    public function getTranslations(?string $locale = null): array
    {
        $locale = $locale ?? app()->getLocale();

        return $this->translations
            ->where('locale', $locale)
            ->pluck('value', 'field')
            ->toArray();
    }

    /**
     * Scope to eager load translations for a specific locale.
     */
    public function scopeWithTranslations($query, ?string $locale = null)
    {
        $locale = $locale ?? app()->getLocale();

        return $query->with(['translations' => function ($q) use ($locale) {
            $q->where('locale', $locale);
        }]);
    }
}
