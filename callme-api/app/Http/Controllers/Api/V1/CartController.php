<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\CartResource;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $cart->load(['items.variant.product.images']);

        return $this->success(new CartResource($cart));
    }

    public function addItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'product_variant_id' => 'required|uuid|exists:product_variants,id',
            'quantity' => 'required|integer|min:1',
        ]);

        $cart = $this->getOrCreateCart($request);

        $existingItem = $cart->items()
            ->where('product_variant_id', $validated['product_variant_id'])
            ->first();

        if ($existingItem) {
            $existingItem->update([
                'quantity' => $existingItem->quantity + $validated['quantity'],
            ]);
            $existingItem->update([
                'total_price' => $existingItem->unit_price * $existingItem->quantity,
            ]);
        } else {
            $variant = ProductVariant::findOrFail($validated['product_variant_id']);

            $cart->items()->create([
                'product_variant_id' => $validated['product_variant_id'],
                'quantity' => $validated['quantity'],
                'unit_price' => $variant->price,
                'total_price' => $variant->price * $validated['quantity'],
            ]);
        }

        $cart->load(['items.variant.product.images']);

        return $this->created(new CartResource($cart));
    }

    public function updateItem(Request $request, string $itemId): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:0',
        ]);

        $cart = $this->getOrCreateCart($request);
        $item = $cart->items()->findOrFail($itemId);

        if ($validated['quantity'] === 0) {
            $item->delete();
        } else {
            $item->update([
                'quantity' => $validated['quantity'],
                'total_price' => $item->unit_price * $validated['quantity'],
            ]);
        }

        $cart->load(['items.variant.product.images']);

        return $this->success(new CartResource($cart));
    }

    public function removeItem(Request $request, string $itemId): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $cart->items()->findOrFail($itemId)->delete();

        return $this->noContent();
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $cart->items()->delete();

        return $this->noContent();
    }

    public function applyCoupon(Request $request): JsonResponse
    {
        $request->validate(['code' => 'required|string']);

        $cart = $this->getOrCreateCart($request);

        $coupon = \App\Models\Coupon::where('code', $request->input('code'))
            ->active()
            ->firstOrFail();

        $cart->update(['coupon_id' => $coupon->id]);
        $cart->load(['items.variant.product.images', 'coupon']);

        return $this->success(new CartResource($cart));
    }

    public function removeCoupon(Request $request): JsonResponse
    {
        $cart = $this->getOrCreateCart($request);
        $cart->update(['coupon_id' => null]);

        return $this->noContent();
    }

    private function getOrCreateCart(Request $request): Cart
    {
        $userId = $request->attributes->get('user_id');

        if ($userId) {
            $customer = \App\Models\Customer::where('user_id', $userId)->first();
            if ($customer) {
                return Cart::firstOrCreate(
                    ['customer_id' => $customer->id],
                    ['currency_code' => config('callme.currency.default')]
                );
            }
        }

        $sessionId = $request->header('X-Session-ID', session()->getId());

        return Cart::firstOrCreate(
            ['session_id' => $sessionId],
            ['currency_code' => config('callme.currency.default')]
        );
    }
}
