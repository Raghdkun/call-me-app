<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AppMetadata;
use App\Models\ThemeConfig;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class ThemeController extends Controller
{
    public function show(string $app): JsonResponse
    {
        $theme = Cache::rememberForever("theme:{$app}", fn () =>
            ThemeConfig::where('app_id', $app)->where('is_active', true)->first()
        );

        if (!$theme) {
            return $this->notFound('Theme configuration not found');
        }

        return $this->success($theme);
    }

    public function update(Request $request, string $app): JsonResponse
    {
        $validated = $request->validate([
            'config' => 'required|array',
        ]);

        $theme = ThemeConfig::updateOrCreate(
            ['app_id' => $app],
            ['config' => $validated['config'], 'is_active' => true]
        );

        Cache::forget("theme:{$app}");

        return $this->success($theme);
    }

    public function appMetadata(string $appId): JsonResponse
    {
        $metadata = Cache::rememberForever("app_metadata:{$appId}", fn () =>
            AppMetadata::where('app_id', $appId)->first()
        );

        if (!$metadata) {
            return $this->notFound('App metadata not found');
        }

        return $this->success($metadata);
    }

    public function updateAppMetadata(Request $request, string $appId): JsonResponse
    {
        $validated = $request->validate([
            'app_name' => 'string|max:255',
            'app_short_name' => 'nullable|string|max:50',
            'description' => 'nullable|string',
            'tagline' => 'nullable|string|max:255',
            'theme_color' => 'nullable|string|max:20',
            'background_color' => 'nullable|string|max:20',
            'social_links' => 'nullable|array',
            'contact_info' => 'nullable|array',
        ]);

        $metadata = AppMetadata::where('app_id', $appId)->firstOrFail();
        $metadata->update($validated);

        Cache::forget("app_metadata:{$appId}");

        return $this->success($metadata);
    }
}
