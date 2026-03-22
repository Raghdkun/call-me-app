<?php

namespace App\Http\Controllers\Api\V1\Pos;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Payment;
use App\Models\PosTransaction;
use App\Models\PosShift;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosOrderController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.product_variant_id' => 'required|uuid|exists:product_variants,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0',
            'payment_method' => 'required|in:cash,card',
            'currency' => 'nullable|string|size:3',
            'customer_id' => 'nullable|uuid|exists:customers,id',
            'discount_amount' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string|max:500',
            'received_amount' => 'nullable|numeric|min:0',
        ]);

        $userId = $request->attributes->get('user_id');
        $shift = PosShift::where('cashier_id', $userId)->open()->latest()->first();

        if (!$shift) {
            return $this->error('No active POS shift found', 'NO_SHIFT', 422);
        }

        return DB::transaction(function () use ($validated, $shift, $userId) {
            $currency = $validated['currency'] ?? config('callme.currency.default');
            $subtotal = collect($validated['items'])->sum(fn ($i) => $i['unit_price'] * $i['quantity']);
            $discount = $validated['discount_amount'] ?? 0;
            $total = max(0, $subtotal - $discount);

            $order = Order::create([
                'order_number' => Order::generateOrderNumber(),
                'customer_id' => $validated['customer_id'] ?? null,
                'status' => 'completed',
                'currency' => $currency,
                'subtotal' => $subtotal,
                'discount_amount' => $discount,
                'shipping_amount' => 0,
                'tax_amount' => 0,
                'total_amount' => $total,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'paid',
                'notes' => $validated['notes'] ?? null,
                'source' => 'pos',
            ]);

            foreach ($validated['items'] as $item) {
                $variant = \App\Models\ProductVariant::find($item['product_variant_id']);
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $item['product_variant_id'],
                    'product_name' => $variant->product->name ?? 'N/A',
                    'variant_name' => $variant->name ?? '',
                    'sku' => $variant->sku,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['unit_price'] * $item['quantity'],
                ]);
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'completed',
                'note' => 'POS sale completed',
            ]);

            Payment::create([
                'order_id' => $order->id,
                'amount' => $total,
                'currency' => $currency,
                'method' => $validated['payment_method'],
                'status' => 'succeeded',
            ]);

            PosTransaction::create([
                'pos_shift_id' => $shift->id,
                'order_id' => $order->id,
                'type' => 'sale',
                'amount' => $total,
                'payment_method' => $validated['payment_method'],
                'currency' => $currency,
                'cashier_id' => $shift->cashier_id,
                'received_amount' => $validated['received_amount'] ?? $total,
                'change_amount' => max(0, ($validated['received_amount'] ?? $total) - $total),
            ]);

            return $this->created($order->load('items'));
        });
    }

    public function show(string $id): JsonResponse
    {
        $order = Order::with(['items', 'payments', 'statusHistory'])
            ->where('source', 'pos')
            ->findOrFail($id);

        return $this->success($order);
    }

    public function refund(Request $request, string $id): JsonResponse
    {
        $order = Order::where('source', 'pos')->findOrFail($id);

        if ($order->payment_status === 'refunded') {
            return $this->error('Order already refunded', 'ALREADY_REFUNDED', 422);
        }

        $userId = $request->attributes->get('user_id');
        $shift = PosShift::where('cashier_id', $userId)->open()->latest()->first();

        if (!$shift) {
            return $this->error('No active POS shift found', 'NO_SHIFT', 422);
        }

        DB::transaction(function () use ($order, $shift) {
            $order->update(['payment_status' => 'refunded', 'status' => 'cancelled']);

            PosTransaction::create([
                'pos_shift_id' => $shift->id,
                'order_id' => $order->id,
                'type' => 'refund',
                'amount' => -$order->total_amount,
                'payment_method' => $order->payment_method,
                'currency' => $order->currency,
                'cashier_id' => $shift->cashier_id,
            ]);

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'status' => 'cancelled',
                'note' => 'POS refund',
            ]);
        });

        return $this->success($order->fresh());
    }
}
