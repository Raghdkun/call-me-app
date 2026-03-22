<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CollectionResource;
use App\Models\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CollectionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $collections = Collection::where('is_active', true)
            ->withCount('products')
            ->paginate($request->input('per_page', 20));

        return $this->paginated($collections, CollectionResource::class);
    }

    public function show(string $slug): JsonResponse
    {
        $collection = Collection::where('slug', $slug)
            ->where('is_active', true)
            ->with(['products' => fn ($q) => $q->where('status', 'active')->with(['images', 'category'])])
            ->firstOrFail();

        return $this->success(new CollectionResource($collection));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:collections,slug',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'type' => 'in:manual,automated',
            'rules' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);

        $collection = Collection::create($validated);

        return $this->created(new CollectionResource($collection));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $collection = Collection::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'slug' => "string|max:255|unique:collections,slug,{$id}",
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'type' => 'in:manual,automated',
            'rules' => 'nullable|array',
            'is_active' => 'boolean',
        ]);

        $collection->update($validated);

        return $this->success(new CollectionResource($collection));
    }

    public function destroy(string $id): JsonResponse
    {
        Collection::findOrFail($id)->delete();
        return $this->noContent();
    }

    public function addProducts(Request $request, string $id): JsonResponse
    {
        $collection = Collection::findOrFail($id);

        $request->validate([
            'product_ids' => 'required|array',
            'product_ids.*' => 'uuid|exists:products,id',
        ]);

        $maxPosition = $collection->products()->max('collection_products.position') ?? 0;

        $syncData = [];
        foreach ($request->input('product_ids') as $index => $productId) {
            $syncData[$productId] = ['position' => $maxPosition + $index + 1];
        }

        $collection->products()->syncWithoutDetaching($syncData);

        return $this->success(['message' => 'Products added to collection']);
    }

    public function removeProduct(string $id, string $productId): JsonResponse
    {
        $collection = Collection::findOrFail($id);
        $collection->products()->detach($productId);

        return $this->noContent();
    }
}
