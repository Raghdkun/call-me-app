<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Inventory;
use App\Models\InventoryMovement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $inventory = Inventory::with(['variant.product'])
            ->when($request->boolean('low_stock'), fn ($q) =>
                $q->whereColumn('quantity', '<=', 'low_stock_threshold')
            )
            ->when($request->input('search'), fn ($q, $search) =>
                $q->whereHas('variant', fn ($qv) =>
                    $qv->where('sku', 'ilike', "%{$search}%")
                        ->orWhereHas('product', fn ($qp) => $qp->where('name', 'ilike', "%{$search}%"))
                )
            )
            ->paginate($request->input('per_page', 20));

        return $this->paginated($inventory);
    }

    public function update(Request $request, string $variantId): JsonResponse
    {
        $inventory = Inventory::where('product_variant_id', $variantId)->firstOrFail();

        $validated = $request->validate([
            'quantity' => 'required|integer|min:0',
            'reason' => 'required|string|max:255',
        ]);

        $difference = $validated['quantity'] - $inventory->quantity;

        InventoryMovement::create([
            'inventory_id' => $inventory->id,
            'type' => 'adjustment',
            'quantity' => $difference,
            'reason' => $validated['reason'],
            'reference_type' => 'manual',
            'performed_by' => $request->attributes->get('user_id'),
        ]);

        $inventory->update(['quantity' => $validated['quantity']]);

        return $this->success($inventory->load('variant.product'));
    }

    public function movements(Request $request, string $variantId): JsonResponse
    {
        $inventory = Inventory::where('product_variant_id', $variantId)->firstOrFail();

        $movements = InventoryMovement::where('inventory_id', $inventory->id)
            ->latest()
            ->paginate($request->input('per_page', 20));

        return $this->paginated($movements);
    }

    public function lowStock(Request $request): JsonResponse
    {
        $inventory = Inventory::with(['variant.product'])
            ->whereColumn('quantity', '<=', 'low_stock_threshold')
            ->where('track_inventory', true)
            ->paginate($request->input('per_page', 20));

        return $this->paginated($inventory);
    }
}
