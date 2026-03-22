<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PageController extends Controller
{
    public function show(string $slug): JsonResponse
    {
        $page = Page::where('slug', $slug)
            ->published()
            ->with(['blocks' => fn ($q) => $q->visible()->orderBy('sort_order')])
            ->firstOrFail();

        return $this->success($page);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:pages,slug',
            'content' => 'nullable|string',
            'type' => 'nullable|string|max:50',
            'is_published' => 'boolean',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'blocks' => 'nullable|array',
            'blocks.*.type' => 'required|string',
            'blocks.*.content' => 'required|array',
            'blocks.*.settings' => 'nullable|array',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['title']);

        $page = Page::create(collect($validated)->except('blocks')->toArray());

        if (!empty($validated['blocks'])) {
            foreach ($validated['blocks'] as $index => $block) {
                $page->blocks()->create(array_merge($block, [
                    'sort_order' => $index + 1,
                    'is_visible' => true,
                ]));
            }
        }

        return $this->created($page->load('blocks'));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $page = Page::findOrFail($id);

        $validated = $request->validate([
            'title' => 'string|max:255',
            'slug' => "string|max:255|unique:pages,slug,{$id}",
            'content' => 'nullable|string',
            'type' => 'nullable|string|max:50',
            'is_published' => 'boolean',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'published_at' => 'nullable|date',
        ]);

        $page->update($validated);

        return $this->success($page->load('blocks'));
    }

    public function destroy(string $id): JsonResponse
    {
        $page = Page::findOrFail($id);
        $page->blocks()->delete();
        $page->delete();

        return $this->noContent();
    }

    public function landing(): JsonResponse
    {
        $data = cache()->remember('landing_page', 300, fn () => [
            'banners' => \App\Models\Banner::active()->ordered()->limit(10)->get(),
            'featured_products' => \App\Models\Product::where('status', 'active')
                ->where('is_featured', true)
                ->with(['images' => fn ($q) => $q->where('is_primary', true), 'category'])
                ->limit(12)
                ->get(),
            'new_arrivals' => \App\Models\Product::where('status', 'active')
                ->with(['images' => fn ($q) => $q->where('is_primary', true), 'category'])
                ->latest()
                ->limit(12)
                ->get(),
            'collections' => \App\Models\Collection::where('is_active', true)
                ->withCount('products')
                ->limit(6)
                ->get(),
            'sliders' => \App\Models\Slider::active()
                ->with(['items' => fn ($q) => $q->active()->orderBy('sort_order')])
                ->get(),
        ]);

        return $this->success($data);
    }
}
