<?php

namespace App\Services;

use App\Models\Translation;
use Illuminate\Database\Eloquent\Model;

class TranslationService
{
    public function getTranslationsFor(Model $model): array
    {
        return $model->translations()
            ->get()
            ->groupBy('locale')
            ->map(fn ($translations) => $translations->pluck('value', 'field'))
            ->toArray();
    }

    public function bulkSetTranslations(Model $model, string $locale, array $fields): void
    {
        foreach ($fields as $field => $value) {
            $model->translations()->updateOrCreate(
                ['locale' => $locale, 'field' => $field],
                ['value' => $value]
            );
        }
    }

    public function deleteTranslations(Model $model, ?string $locale = null): void
    {
        $query = $model->translations();

        if ($locale) {
            $query->where('locale', $locale);
        }

        $query->delete();
    }

    public function getModelsNeedingTranslation(string $modelClass, string $locale, array $fields): \Illuminate\Database\Eloquent\Collection
    {
        return $modelClass::whereDoesntHave('translations', function ($q) use ($locale, $fields) {
            $q->where('locale', $locale)
              ->whereIn('field', $fields);
        })->get();
    }
}
