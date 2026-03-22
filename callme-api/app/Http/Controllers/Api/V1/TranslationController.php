<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\TranslationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TranslationController extends Controller
{
    public function __construct(
        private TranslationService $translationService
    ) {}

    public function index(Request $request, string $type, string $id): JsonResponse
    {
        $modelClass = $this->resolveModelClass($type);
        if (!$modelClass) {
            return $this->error('Invalid resource type', 'INVALID_TYPE', 422);
        }

        $model = $modelClass::findOrFail($id);
        $translations = $this->translationService->getTranslationsFor($model);

        return $this->success($translations);
    }

    public function store(Request $request, string $type, string $id): JsonResponse
    {
        $modelClass = $this->resolveModelClass($type);
        if (!$modelClass) {
            return $this->error('Invalid resource type', 'INVALID_TYPE', 422);
        }

        $validated = $request->validate([
            'translations' => 'required|array',
            'translations.*.locale' => 'required|string|max:5',
            'translations.*.field' => 'required|string|max:50',
            'translations.*.value' => 'required|string',
        ]);

        $model = $modelClass::findOrFail($id);
        $this->translationService->bulkSetTranslations($model, $validated['translations']);

        return $this->success(['message' => 'Translations saved']);
    }

    public function destroy(Request $request, string $type, string $id): JsonResponse
    {
        $modelClass = $this->resolveModelClass($type);
        if (!$modelClass) {
            return $this->error('Invalid resource type', 'INVALID_TYPE', 422);
        }

        $model = $modelClass::findOrFail($id);
        $locale = $request->input('locale');

        $this->translationService->deleteTranslations($model, $locale);

        return $this->noContent();
    }

    private function resolveModelClass(string $type): ?string
    {
        return match ($type) {
            'products' => \App\Models\Product::class,
            'categories' => \App\Models\Category::class,
            'brands' => \App\Models\Brand::class,
            'collections' => \App\Models\Collection::class,
            'banners' => \App\Models\Banner::class,
            'sliders' => \App\Models\Slider::class,
            'pages' => \App\Models\Page::class,
            default => null,
        };
    }
}
