<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\CouponUsage;
use App\Models\Customer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Services\CurrencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    public function __construct(
        private CurrencyService $currencyService
    ) {}

    public function process(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'shipping_address_id' => 'required|uuid|exists:addresses,id',
            'billing_address_id' => 'nullable|uuid|exists:addresses,id',
            'payment_method' => 'required|in:cod,stripe',
            'currency' => 'nullable|string|size:3',
            'notes' => 'nullable|string|max:1000',
            'coupon_code' => 'nullable|string',
        ]);

        $userId = $request->attributes->get('user_id');
        $customer = Customer::where('user_id', $userId)->firstOrFail();
        $cart = Cart::where('customer_id', $customer->id)->with('items.variant.product')->first();

        if (!$cart || $cart->items->isEmpty()) {
            return $this->error('Cart is empty', 'EMPTY_CART', 422);
        }

        $currency = $validated['currency'] ?? config('callme.currency.default');

        return DB::transaction(function () use ($validated, $customer, $cart, $currency) {
            $subtotal = 0;
            foreach ($cart->items as $item) {
                $subtotal += $item->variant->price * $item->quantity;
            }

            $discountAmount = 0;
            $couponId = null;
            if (!empty($validated['coupon_code'])) {
                $coupon = Coupon::where('code', $validated['coupon_code'])->active()->first();
                if ($coupon && !$coupon->isExpired && !$coupon->isUsageLimitReached) {
                    $discountAmount = $coupon->type === 'percentage'
                        ? $subtotal * ($coupon->value / 100)
                        : $coupon->value;
                    if ($coupon->max_discount_amount) {
                        $discountAmount = min($discountAmount, $coupon->max_discount_amount);
                    }
                    $couponId = $coupon->id;
                }
            }

            $totalAmount = max(0, $subtotal - $discountAmount);

            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'customer_id' => $customer->id,
                'status' => 'pending',
                'currency' => $currency,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'shipping_amount' => 0,
                'tax_amount' => 0,
                'total_amount' => $totalAmount,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'pending',
                'shipping_address' => $customer->addresses()->find($validated['shipping_address_id'])?->toArray(),
                'billing_address' => $customer->addresses()->find($validated['billing_address_id'] ?? $validated['shipping_address_id'])?->toArray(),
                'coupon_id' => $couponId,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($cart->items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->variant->product_id,
                    'product_variant_id' => $item->product_variant_id,
                    'product_name' => $item->variant->product->name,
                    'variant_name' => $item->variant->name,
                    'sku' => $item->variant->sku,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->variant->price,
                    'total_price' => $item->variant->price * $item->quantity,
                ]);
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'pending',
                'note' => 'Order placed',
            ]);

            if ($couponId) {
                CouponUsage::create([
                    'coupon_id' => $couponId,
                    'customer_id' => $customer->id,
                    'order_id' => $order->id,
                ]);
            }

            // Clear cart
            $cart->items()->delete();
            $cart->update(['coupon_code' => null, 'discount_amount' => 0]);

            return $this->created($order->load(['items', 'statusHistory']));
        });
    }

    public function summary(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $customer = Customer::where('user_id', $userId)->firstOrFail();
        $cart = Cart::where('customer_id', $customer->id)->with('items.variant.product')->first();

        if (!$cart || $cart->items->isEmpty()) {
            return $this->error('Cart is empty', 'EMPTY_CART', 422);
        }

        $subtotal = 0;
        foreach ($cart->items as $item) {
            $subtotal += $item->variant->price * $item->quantity;
        }

        return $this->success([
            'item_count' => $cart->items->sum('quantity'),
            'subtotal' => $subtotal,
            'discount_amount' => $cart->discount_amount ?? 0,
            'shipping_amount' => 0,
            'tax_amount' => 0,
            'total' => max(0, $subtotal - ($cart->discount_amount ?? 0)),
            'currency' => config('callme.currency.default'),
        ]);
    }
}
