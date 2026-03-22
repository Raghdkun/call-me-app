<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BannerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $banners = Banner::active()
            ->when($request->input('position'), fn ($q, $pos) => $q->forPosition($pos))
            ->when($request->input('app'), fn ($q, $app) => $q->forApp($app))
            ->ordered()
            ->get();

        return $this->success($banners);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'image_url' => 'required|string',
            'mobile_image_url' => 'nullable|string',
            'link_url' => 'nullable|string',
            'link_text' => 'nullable|string|max:100',
            'position' => 'nullable|string|max:50',
            'background_color' => 'nullable|string|max:20',
            'text_color' => 'nullable|string|max:20',
            'is_active' => 'boolean',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date|after:starts_at',
            'sort_order' => 'nullable|integer',
            'target_apps' => 'nullable|array',
        ]);

        $banner = Banner::create($validated);

        return $this->created($banner);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $banner = Banner::findOrFail($id);

        $validated = $request->validate([
            'title' => 'string|max:255',
            'subtitle' => 'nullable|string|max:255',
            'image_url' => 'string',
            'mobile_image_url' => 'nullable|string',
            'link_url' => 'nullable|string',
            'link_text' => 'nullable|string|max:100',
            'position' => 'nullable|string|max:50',
            'background_color' => 'nullable|string|max:20',
            'text_color' => 'nullable|string|max:20',
            'is_active' => 'boolean',
            'starts_at' => 'nullable|date',
            'ends_at' => 'nullable|date',
            'sort_order' => 'nullable|integer',
            'target_apps' => 'nullable|array',
        ]);

        $banner->update($validated);

        return $this->success($banner);
    }

    public function destroy(string $id): JsonResponse
    {
        Banner::findOrFail($id)->delete();
        return $this->noContent();
    }
}
