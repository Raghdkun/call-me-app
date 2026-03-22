<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CategoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        if ($request->boolean('tree')) {
            $categories = Category::with('children')
                ->whereNull('parent_id')
                ->where('is_active', true)
                ->orderBy('position')
                ->get();

            return $this->success(CategoryResource::collection($categories));
        }

        $categories = Category::where('is_active', true)
            ->orderBy('position')
            ->paginate($request->input('per_page', 50));

        return $this->paginated($categories, CategoryResource::class);
    }

    public function show(string $slug): JsonResponse
    {
        $category = Category::where('slug', $slug)
            ->where('is_active', true)
            ->with('children')
            ->withCount('products')
            ->firstOrFail();

        return $this->success(new CategoryResource($category));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:categories,slug',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|uuid|exists:categories,id',
            'position' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);

        $category = Category::create($validated);

        return $this->created(new CategoryResource($category));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'slug' => "string|max:255|unique:categories,slug,{$id}",
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'parent_id' => 'nullable|uuid|exists:categories,id',
            'position' => 'integer|min:0',
            'is_active' => 'boolean',
        ]);

        $category->update($validated);

        return $this->success(new CategoryResource($category));
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $category = Category::withCount('products')->findOrFail($id);

        if ($category->products_count > 0 && !$request->boolean('force')) {
            return $this->error('Category has products. Use ?force=true to delete.', 'CONFLICT', 409);
        }

        $category->delete();

        return $this->noContent();
    }
}
