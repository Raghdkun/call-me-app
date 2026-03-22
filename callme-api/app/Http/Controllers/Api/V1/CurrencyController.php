<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Currency;
use App\Services\CurrencyService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CurrencyController extends Controller
{
    public function __construct(
        private CurrencyService $currencyService
    ) {}

    public function index(): JsonResponse
    {
        $currencies = Currency::where('is_active', true)
            ->orderBy('is_default', 'desc')
            ->orderBy('code')
            ->get();

        return $this->success($currencies);
    }

    public function convert(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'amount' => 'required|numeric|min:0',
            'from' => 'required|string|size:3',
            'to' => 'required|string|size:3',
        ]);

        $result = $this->currencyService->convert(
            $validated['amount'],
            $validated['from'],
            $validated['to']
        );

        return $this->success($result);
    }

    public function rates(Request $request): JsonResponse
    {
        $base = $request->input('base', 'USD');
        $rates = $this->currencyService->getAllRates($base);

        return $this->success($rates);
    }

    public function rateHistory(Request $request, string $from, string $to): JsonResponse
    {
        $days = $request->input('days', 30);
        $history = $this->currencyService->getRateHistory($from, $to, $days);

        return $this->success($history);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|size:3|unique:currencies,code',
            'name' => 'required|string|max:100',
            'name_ar' => 'nullable|string|max:100',
            'symbol' => 'required|string|max:10',
            'decimal_places' => 'nullable|integer|min:0|max:6',
            'is_active' => 'boolean',
        ]);

        $currency = Currency::create($validated);

        return $this->created($currency);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $currency = Currency::findOrFail($id);

        $validated = $request->validate([
            'name' => 'string|max:100',
            'name_ar' => 'nullable|string|max:100',
            'symbol' => 'string|max:10',
            'decimal_places' => 'integer|min:0|max:6',
            'is_active' => 'boolean',
        ]);

        $currency->update($validated);

        return $this->success($currency);
    }
}
