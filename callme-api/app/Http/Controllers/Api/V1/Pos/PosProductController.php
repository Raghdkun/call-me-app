<?php

namespace App\Http\Controllers\Api\V1\Pos;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PosProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::where('status', 'active')
            ->when($request->input('search'), fn ($q, $search) =>
                $q->where('name', 'ilike', "%{$search}%")
                    ->orWhereHas('variants', fn ($qv) => $qv->where('sku', 'ilike', "%{$search}%")
                        ->orWhere('barcode', $search))
            )
            ->when($request->input('category_id'), fn ($q, $cat) => $q->where('category_id', $cat))
            ->with(['variants' => fn ($q) => $q->where('is_active', true), 'images' => fn ($q) => $q->where('is_primary', true)])
            ->paginate($request->input('per_page', 50));

        return $this->paginated($products);
    }

    public function scanBarcode(Request $request): JsonResponse
    {
        $request->validate(['barcode' => 'required|string']);

        $variant = ProductVariant::where('barcode', $request->input('barcode'))
            ->where('is_active', true)
            ->with(['product' => fn ($q) => $q->with(['images' => fn ($qi) => $qi->where('is_primary', true)])])
            ->first();

        if (!$variant) {
            return $this->notFound('Product not found for this barcode');
        }

        return $this->success($variant);
    }
}
