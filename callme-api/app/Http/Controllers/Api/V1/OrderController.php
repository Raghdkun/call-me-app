<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $permissions = $request->attributes->get('permissions', []);

        $query = Order::with(['items', 'customer']);

        if (!in_array('orders.view_all', $permissions) && !in_array('super_admin', $permissions)) {
            $query->whereHas('customer', fn ($q) => $q->where('user_id', $userId));
        }

        $orders = $query->when($request->input('status'), fn ($q, $status) => $q->where('status', $status))
            ->latest()
            ->paginate($request->input('per_page', 20));

        return $this->paginated($orders, OrderResource::class);
    }

    public function show(Request $request, string $id): JsonResponse
    {
        $order = Order::with(['items.variant.product', 'statusHistory', 'payment', 'refunds', 'customer', 'shippingAddress'])
            ->findOrFail($id);

        return $this->success(new OrderResource($order));
    }

    public function updateStatus(Request $request, string $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|string|in:pending,confirmed,processing,shipped,delivered,completed,cancelled,returned,refunded',
            'note' => 'nullable|string|max:500',
        ]);

        $fromStatus = $order->status;

        $order->update(['status' => $validated['status']]);

        OrderStatusHistory::create([
            'order_id' => $order->id,
            'from_status' => $fromStatus,
            'to_status' => $validated['status'],
            'changed_by' => $request->attributes->get('user_id'),
            'note' => $validated['note'] ?? null,
        ]);

        return $this->success(new OrderResource($order->fresh(['items', 'statusHistory'])));
    }

    public function cancel(Request $request, string $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        if (!$order->isCancellable) {
            return $this->error('Order cannot be cancelled', 'ORDER_NOT_CANCELLABLE', 422);
        }

        $fromStatus = $order->status;
        $order->update(['status' => 'cancelled']);

        OrderStatusHistory::create([
            'order_id' => $order->id,
            'from_status' => $fromStatus,
            'to_status' => 'cancelled',
            'changed_by' => $request->attributes->get('user_id'),
            'note' => $request->input('reason', 'Cancelled by user'),
        ]);

        return $this->success(new OrderResource($order->fresh()));
    }

    public function invoice(string $id): JsonResponse
    {
        $order = Order::with(['items.variant.product', 'customer', 'shippingAddress'])->findOrFail($id);

        // PDF generation placeholder - will use DomPDF
        return $this->success([
            'order_number' => $order->order_number,
            'message' => 'Invoice PDF generation endpoint',
        ]);
    }
}
