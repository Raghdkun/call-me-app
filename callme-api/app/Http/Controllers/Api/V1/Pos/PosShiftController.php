<?php

namespace App\Http\Controllers\Api\V1\Pos;

use App\Http\Controllers\Controller;
use App\Models\PosShift;
use App\Models\PosTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PosShiftController extends Controller
{
    public function open(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $existingShift = PosShift::where('cashier_id', $userId)->open()->first();
        if ($existingShift) {
            return $this->error('You already have an open shift', 'SHIFT_EXISTS', 422);
        }

        $validated = $request->validate([
            'opening_amount' => 'required|numeric|min:0',
            'register_id' => 'nullable|string|max:50',
        ]);

        $shift = PosShift::create([
            'cashier_id' => $userId,
            'opened_at' => now(),
            'opening_amount' => $validated['opening_amount'],
            'register_id' => $validated['register_id'] ?? null,
            'status' => 'open',
        ]);

        return $this->created($shift);
    }

    public function close(Request $request, string $id): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $shift = PosShift::where('cashier_id', $userId)->open()->findOrFail($id);

        $validated = $request->validate([
            'closing_amount' => 'required|numeric|min:0',
            'notes' => 'nullable|string|max:500',
        ]);

        $expectedAmount = $shift->opening_amount + 
            PosTransaction::where('pos_shift_id', $shift->id)->sum('amount');

        $shift->update([
            'closed_at' => now(),
            'closing_amount' => $validated['closing_amount'],
            'expected_amount' => $expectedAmount,
            'difference' => $validated['closing_amount'] - $expectedAmount,
            'status' => 'closed',
            'notes' => $validated['notes'] ?? null,
        ]);

        return $this->success($shift->load('transactions'));
    }

    public function current(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');
        $shift = PosShift::where('cashier_id', $userId)
            ->open()
            ->withCount('transactions')
            ->with(['transactions' => fn ($q) => $q->latest()->limit(10)])
            ->first();

        if (!$shift) {
            return $this->notFound('No active shift');
        }

        $summary = [
            'shift' => $shift,
            'total_sales' => PosTransaction::where('pos_shift_id', $shift->id)->where('type', 'sale')->sum('amount'),
            'total_refunds' => abs(PosTransaction::where('pos_shift_id', $shift->id)->where('type', 'refund')->sum('amount')),
            'transaction_count' => $shift->transactions_count,
        ];

        return $this->success($summary);
    }

    public function history(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $shifts = PosShift::where('cashier_id', $userId)
            ->closed()
            ->withCount('transactions')
            ->latest('closed_at')
            ->paginate($request->input('per_page', 20));

        return $this->paginated($shifts);
    }
}
