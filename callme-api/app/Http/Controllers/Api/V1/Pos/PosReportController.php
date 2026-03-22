<?php

namespace App\Http\Controllers\Api\V1\Pos;

use App\Http\Controllers\Controller;
use App\Models\PosShift;
use App\Models\PosTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PosReportController extends Controller
{
    public function dailySummary(Request $request): JsonResponse
    {
        $date = $request->input('date', now()->toDateString());

        $transactions = PosTransaction::whereDate('created_at', $date);

        $summary = [
            'date' => $date,
            'total_sales' => (clone $transactions)->where('type', 'sale')->sum('amount'),
            'total_refunds' => abs((clone $transactions)->where('type', 'refund')->sum('amount')),
            'total_transactions' => (clone $transactions)->count(),
            'cash_sales' => (clone $transactions)->where('type', 'sale')->where('payment_method', 'cash')->sum('amount'),
            'card_sales' => (clone $transactions)->where('type', 'sale')->where('payment_method', 'card')->sum('amount'),
            'shifts' => PosShift::whereDate('opened_at', $date)->withCount('transactions')->get(),
        ];

        $summary['net_sales'] = $summary['total_sales'] - $summary['total_refunds'];

        return $this->success($summary);
    }

    public function salesByPaymentMethod(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $from = $validated['from'] ?? now()->subDays(7)->toDateString();
        $to = $validated['to'] ?? now()->toDateString();

        $breakdown = PosTransaction::select(
            'payment_method',
            DB::raw('count(*) as count'),
            DB::raw('sum(case when type = \'sale\' then amount else 0 end) as sales'),
            DB::raw('sum(case when type = \'refund\' then abs(amount) else 0 end) as refunds')
        )
            ->whereBetween('created_at', [$from, $to])
            ->groupBy('payment_method')
            ->get();

        return $this->success($breakdown);
    }
}
