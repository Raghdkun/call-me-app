<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Http\Resources\ProductListResource;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Spatie\QueryBuilder\QueryBuilder;
use Spatie\QueryBuilder\AllowedFilter;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = QueryBuilder::for(Product::class)
            ->allowedFilters([
                AllowedFilter::exact('category', 'category.slug'),
                AllowedFilter::exact('category_id'),
                AllowedFilter::exact('brand', 'brand.slug'),
                AllowedFilter::exact('brand_id'),
                AllowedFilter::scope('search'),
                AllowedFilter::scope('min_price', 'priceFrom'),
                AllowedFilter::scope('max_price', 'priceTo'),
                AllowedFilter::exact('status'),
                AllowedFilter::exact('is_featured'),
            ])
            ->allowedSorts(['name', 'price', 'created_at'])
            ->allowedIncludes(['category', 'brand', 'images', 'variants', 'tags'])
            ->where('status', 'active')
            ->with(['images' => fn ($q) => $q->where('is_primary', true), 'category', 'brand'])
            ->paginate($request->input('per_page', 20));

        return $this->paginated($products, ProductListResource::class);
    }

    public function show(string $slug): JsonResponse
    {
        $product = Product::where('slug', $slug)
            ->where('status', 'active')
            ->with(['variants', 'images', 'specifications', 'category', 'brand', 'tags'])
            ->firstOrFail();

        return $this->success(new ProductResource($product));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'slug' => 'nullable|string|max:255|unique:products,slug',
            'description' => 'nullable|string',
            'short_description' => 'nullable|string|max:500',
            'price' => 'required|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'sku' => 'nullable|string|max:100|unique:products,sku',
            'barcode' => 'nullable|string|max:100',
            'status' => 'in:draft,active,archived',
            'is_featured' => 'boolean',
            'category_id' => 'required|uuid|exists:categories,id',
            'brand_id' => 'nullable|uuid|exists:brands,id',
            'weight' => 'nullable|numeric|min:0',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'variants' => 'nullable|array',
            'variants.*.name' => 'required|string',
            'variants.*.sku' => 'required|string|unique:product_variants,sku',
            'variants.*.price' => 'required|numeric|min:0',
            'tags' => 'nullable|array',
            'tags.*' => 'uuid|exists:tags,id',
        ]);

        $validated['slug'] = $validated['slug'] ?? Str::slug($validated['name']);

        $product = Product::create(collect($validated)->except(['variants', 'tags'])->toArray());

        if (!empty($validated['variants'])) {
            foreach ($validated['variants'] as $variant) {
                $product->variants()->create($variant);
            }
        }

        if (!empty($validated['tags'])) {
            $product->tags()->sync($validated['tags']);
        }

        $product->load(['variants', 'images', 'category', 'brand', 'tags']);

        return $this->created(new ProductResource($product));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'slug' => "string|max:255|unique:products,slug,{$id}",
            'description' => 'nullable|string',
            'short_description' => 'nullable|string|max:500',
            'price' => 'numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'sku' => "nullable|string|max:100|unique:products,sku,{$id}",
            'barcode' => 'nullable|string|max:100',
            'status' => 'in:draft,active,archived',
            'is_featured' => 'boolean',
            'category_id' => 'uuid|exists:categories,id',
            'brand_id' => 'nullable|uuid|exists:brands,id',
            'weight' => 'nullable|numeric|min:0',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'tags' => 'nullable|array',
            'tags.*' => 'uuid|exists:tags,id',
        ]);

        $product->update(collect($validated)->except(['tags'])->toArray());

        if (isset($validated['tags'])) {
            $product->tags()->sync($validated['tags']);
        }

        $product->load(['variants', 'images', 'category', 'brand', 'tags']);

        return $this->success(new ProductResource($product));
    }

    public function destroy(string $id): JsonResponse
    {
        $product = Product::findOrFail($id);
        $product->delete();

        return $this->noContent();
    }

    public function storeImage(Request $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,webp,gif|max:10240',
            'alt' => 'nullable|string|max:255',
            'is_primary' => 'boolean',
        ]);

        $path = $request->file('image')->store("products/{$id}", 'public');

        if ($request->boolean('is_primary')) {
            $product->images()->update(['is_primary' => false]);
        }

        $image = $product->images()->create([
            'url' => $path,
            'alt' => $request->input('alt'),
            'is_primary' => $request->boolean('is_primary', $product->images()->count() === 0),
            'position' => $product->images()->max('position') + 1,
        ]);

        return $this->created($image);
    }

    public function destroyImage(string $id, string $imageId): JsonResponse
    {
        $image = ProductImage::where('product_id', $id)->findOrFail($imageId);
        $image->delete();

        return $this->noContent();
    }

    public function storeVariant(Request $request, string $id): JsonResponse
    {
        $product = Product::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'sku' => 'required|string|max:100|unique:product_variants,sku',
            'price' => 'required|numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'weight' => 'nullable|numeric|min:0',
            'option1_name' => 'nullable|string',
            'option1_value' => 'nullable|string',
            'option2_name' => 'nullable|string',
            'option2_value' => 'nullable|string',
        ]);

        $variant = $product->variants()->create($validated);

        return $this->created($variant);
    }

    public function updateVariant(Request $request, string $id, string $variantId): JsonResponse
    {
        $variant = ProductVariant::where('product_id', $id)->findOrFail($variantId);

        $validated = $request->validate([
            'name' => 'string|max:255',
            'sku' => "string|max:100|unique:product_variants,sku,{$variantId}",
            'price' => 'numeric|min:0',
            'compare_at_price' => 'nullable|numeric|min:0',
            'cost' => 'nullable|numeric|min:0',
            'weight' => 'nullable|numeric|min:0',
            'option1_name' => 'nullable|string',
            'option1_value' => 'nullable|string',
            'option2_name' => 'nullable|string',
            'option2_value' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $variant->update($validated);

        return $this->success($variant);
    }

    public function destroyVariant(string $id, string $variantId): JsonResponse
    {
        $variant = ProductVariant::where('product_id', $id)->findOrFail($variantId);
        $variant->delete();

        return $this->noContent();
    }
}
