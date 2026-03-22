<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customer = $this->getCustomer($request);

        $wishlist = Wishlist::where('customer_id', $customer->id)
            ->with(['product' => fn ($q) => $q->with(['images' => fn ($qi) => $qi->where('is_primary', true), 'category'])])
            ->latest()
            ->paginate($request->input('per_page', 20));

        return $this->paginated($wishlist);
    }

    public function toggle(Request $request, string $productId): JsonResponse
    {
        $customer = $this->getCustomer($request);

        $existing = Wishlist::where('customer_id', $customer->id)
            ->where('product_id', $productId)
            ->first();

        if ($existing) {
            $existing->delete();
            return $this->success(['removed' => true, 'message' => 'Removed from wishlist']);
        }

        Wishlist::create([
            'customer_id' => $customer->id,
            'product_id' => $productId,
        ]);

        return $this->created(['removed' => false, 'message' => 'Added to wishlist']);
    }

    public function destroy(Request $request, string $productId): JsonResponse
    {
        $customer = $this->getCustomer($request);

        Wishlist::where('customer_id', $customer->id)
            ->where('product_id', $productId)
            ->delete();

        return $this->noContent();
    }

    private function getCustomer(Request $request): Customer
    {
        $userId = $request->attributes->get('user_id');
        return Customer::where('user_id', $userId)->firstOrFail();
    }
}
