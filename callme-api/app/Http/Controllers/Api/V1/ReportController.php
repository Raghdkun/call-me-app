<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Customer;
use App\Models\OrderItem;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    public function dashboard(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $from = $validated['from'] ?? now()->subDays(30)->toDateString();
        $to = $validated['to'] ?? now()->toDateString();

        $data = [
            'total_orders' => Order::whereBetween('created_at', [$from, $to])->count(),
            'total_revenue' => Order::whereBetween('created_at', [$from, $to])
                ->where('payment_status', 'paid')
                ->sum('total_amount'),
            'total_customers' => Customer::whereBetween('created_at', [$from, $to])->count(),
            'total_products' => Product::where('status', 'active')->count(),
            'average_order_value' => Order::whereBetween('created_at', [$from, $to])
                ->where('payment_status', 'paid')
                ->avg('total_amount') ?? 0,
            'pending_orders' => Order::where('status', 'pending')->count(),
        ];

        return $this->success($data);
    }

    public function salesReport(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
            'group_by' => 'nullable|in:day,week,month',
        ]);

        $from = $validated['from'] ?? now()->subDays(30)->toDateString();
        $to = $validated['to'] ?? now()->toDateString();
        $groupBy = $validated['group_by'] ?? 'day';

        $dateFormat = match ($groupBy) {
            'day' => 'YYYY-MM-DD',
            'week' => 'IYYY-IW',
            'month' => 'YYYY-MM',
        };

        $sales = Order::select(
            DB::raw("to_char(created_at, '{$dateFormat}') as period"),
            DB::raw('count(*) as order_count'),
            DB::raw('sum(total_amount) as revenue'),
            DB::raw('avg(total_amount) as avg_order_value')
        )
            ->whereBetween('created_at', [$from, $to])
            ->where('payment_status', 'paid')
            ->groupBy('period')
            ->orderBy('period')
            ->get();

        return $this->success($sales);
    }

    public function topProducts(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
            'limit' => 'nullable|integer|min:1|max:100',
        ]);

        $from = $validated['from'] ?? now()->subDays(30)->toDateString();
        $to = $validated['to'] ?? now()->toDateString();
        $limit = $validated['limit'] ?? 10;

        $topProducts = OrderItem::select(
            'product_id',
            'product_name',
            DB::raw('sum(quantity) as total_sold'),
            DB::raw('sum(total_price) as revenue')
        )
            ->whereHas('order', fn ($q) => $q->whereBetween('created_at', [$from, $to])->where('payment_status', 'paid'))
            ->groupBy('product_id', 'product_name')
            ->orderByDesc('revenue')
            ->limit($limit)
            ->get();

        return $this->success($topProducts);
    }
}
