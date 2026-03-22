<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReviewResource;
use App\Models\Customer;
use App\Models\Order;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request, string $productId): JsonResponse
    {
        $reviews = Review::where('product_id', $productId)
            ->approved()
            ->with('customer')
            ->latest()
            ->paginate($request->input('per_page', 10));

        return $this->paginated($reviews, ReviewResource::class);
    }

    public function store(Request $request, string $productId): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $customer = Customer::where('user_id', $userId)->firstOrFail();

        $existing = Review::where('product_id', $productId)
            ->where('customer_id', $customer->id)
            ->exists();

        if ($existing) {
            return $this->error('You have already reviewed this product', 'CONFLICT', 409);
        }

        $validated = $request->validate([
            'rating' => 'required|integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'nullable|string|max:2000',
        ]);

        $isVerified = Order::whereHas('customer', fn ($q) => $q->where('user_id', $userId))
            ->whereHas('items.variant.product', fn ($q) => $q->where('products.id', $productId))
            ->where('status', 'delivered')
            ->exists();

        $review = Review::create([
            'product_id' => $productId,
            'customer_id' => $customer->id,
            'rating' => $validated['rating'],
            'title' => $validated['title'] ?? null,
            'comment' => $validated['comment'] ?? null,
            'status' => 'pending',
            'is_verified_purchase' => $isVerified,
        ]);

        return $this->created(new ReviewResource($review));
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $customer = Customer::where('user_id', $userId)->firstOrFail();

        $review = Review::where('customer_id', $customer->id)->findOrFail($id);

        $validated = $request->validate([
            'rating' => 'integer|min:1|max:5',
            'title' => 'nullable|string|max:255',
            'comment' => 'nullable|string|max:2000',
        ]);

        $review->update($validated);

        return $this->success(new ReviewResource($review));
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $customer = Customer::where('user_id', $userId)->firstOrFail();

        Review::where('customer_id', $customer->id)->findOrFail($id)->delete();

        return $this->noContent();
    }

    public function approve(string $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $review->update(['status' => 'approved']);

        return $this->success(new ReviewResource($review));
    }

    public function reject(string $id): JsonResponse
    {
        $review = Review::findOrFail($id);
        $review->update(['status' => 'rejected']);

        return $this->success(new ReviewResource($review));
    }
}
