<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Slider;
use App\Models\SliderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SliderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $sliders = Slider::active()
            ->when($request->input('position'), fn ($q, $pos) => $q->forPosition($pos))
            ->when($request->input('app'), fn ($q, $app) => $q->forApp($app))
            ->with(['items' => fn ($q) => $q->active()])
            ->get();

        return $this->success($sliders);
    }

    public function show(string $id): JsonResponse
    {
        $slider = Slider::with(['items' => fn ($q) => $q->active()->orderBy('sort_order')])
            ->findOrFail($id);

        return $this->success($slider);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:sliders,slug',
            'position' => 'nullable|string|max:50',
            'autoplay' => 'boolean',
            'autoplay_speed' => 'nullable|integer|min:1000',
            'is_active' => 'boolean',
            'target_apps' => 'nullable|array',
            'items' => 'nullable|array',
            'items.*.title' => 'nullable|string|max:255',
            'items.*.image_url' => 'required|string',
            'items.*.link_url' => 'nullable|string',
        ]);

        $slider = Slider::create(collect($validated)->except('items')->toArray());

        if (!empty($validated['items'])) {
            foreach ($validated['items'] as $index => $item) {
                $slider->items()->create(array_merge($item, ['sort_order' => $index + 1, 'is_active' => true]));
            }
        }

        return $this->created($slider->load('items'));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $slider = Slider::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'slug' => "string|max:255|unique:sliders,slug,{$id}",
            'position' => 'nullable|string|max:50',
            'autoplay' => 'boolean',
            'autoplay_speed' => 'nullable|integer|min:1000',
            'is_active' => 'boolean',
            'target_apps' => 'nullable|array',
        ]);

        $slider->update($validated);

        return $this->success($slider->load('items'));
    }

    public function destroy(string $id): JsonResponse
    {
        $slider = Slider::findOrFail($id);
        $slider->items()->delete();
        $slider->delete();

        return $this->noContent();
    }
}
