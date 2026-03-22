<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class SettingsController extends Controller
{
    public function index(): JsonResponse
    {
        $settings = Setting::all()
            ->groupBy('group_name')
            ->map(fn ($group) => $group->pluck('value', 'key'));

        return $this->success($settings);
    }

    public function publicSettings(): JsonResponse
    {
        $settings = Cache::rememberForever('settings:public', fn () =>
            Setting::where('is_public', true)
                ->get()
                ->pluck('value', 'key')
        );

        return $this->success($settings);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'required',
        ]);

        foreach ($validated['settings'] as $item) {
            Setting::where('key', $item['key'])->update(['value' => $item['value']]);
        }

        Cache::forget('settings:public');

        return $this->success(['message' => 'Settings updated']);
    }
}
