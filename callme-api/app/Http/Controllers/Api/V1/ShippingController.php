<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ShippingRate;
use App\Models\ShippingZone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShippingController extends Controller
{
    public function zones(): JsonResponse
    {
        $zones = ShippingZone::where('is_active', true)
            ->with('rates')
            ->get();

        return $this->success($zones);
    }

    public function rates(string $zoneId): JsonResponse
    {
        $rates = ShippingRate::where('shipping_zone_id', $zoneId)
            ->where('is_active', true)
            ->orderBy('rate')
            ->get();

        return $this->success($rates);
    }

    public function calculate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'country' => 'required|string|size:2',
            'state' => 'nullable|string',
            'weight' => 'nullable|numeric|min:0',
            'subtotal' => 'required|numeric|min:0',
        ]);

        $zone = ShippingZone::where('is_active', true)
            ->whereJsonContains('countries', $validated['country'])
            ->first();

        if (!$zone) {
            $zone = ShippingZone::where('is_active', true)
                ->where('name', 'ilike', '%default%')
                ->first();
        }

        if (!$zone) {
            return $this->success(['rates' => [], 'message' => 'No shipping available for this location']);
        }

        $rates = ShippingRate::where('shipping_zone_id', $zone->id)
            ->where('is_active', true)
            ->where(function ($q) use ($validated) {
                $q->whereNull('min_order_amount')
                    ->orWhere('min_order_amount', '<=', $validated['subtotal']);
            })
            ->when(isset($validated['weight']), function ($q) use ($validated) {
                $q->where(function ($qw) use ($validated) {
                    $qw->whereNull('min_weight')
                        ->orWhere('min_weight', '<=', $validated['weight']);
                })->where(function ($qw) use ($validated) {
                    $qw->whereNull('max_weight')
                        ->orWhere('max_weight', '>=', $validated['weight']);
                });
            })
            ->orderBy('rate')
            ->get();

        return $this->success([
            'zone' => $zone->name,
            'rates' => $rates,
        ]);
    }

    public function storeZone(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'countries' => 'required|array',
            'countries.*' => 'string|size:2',
            'is_active' => 'boolean',
        ]);

        $zone = ShippingZone::create($validated);

        return $this->created($zone);
    }

    public function updateZone(Request $request, string $id): JsonResponse
    {
        $zone = ShippingZone::findOrFail($id);
        $zone->update($request->validate([
            'name' => 'string|max:255',
            'countries' => 'array',
            'is_active' => 'boolean',
        ]));

        return $this->success($zone);
    }

    public function storeRate(Request $request, string $zoneId): JsonResponse
    {
        ShippingZone::findOrFail($zoneId);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|in:flat,weight_based,free',
            'rate' => 'required|numeric|min:0',
            'currency' => 'nullable|string|size:3',
            'min_weight' => 'nullable|numeric|min:0',
            'max_weight' => 'nullable|numeric|min:0',
            'min_order_amount' => 'nullable|numeric|min:0',
            'estimated_days_min' => 'nullable|integer|min:0',
            'estimated_days_max' => 'nullable|integer|min:0',
            'is_active' => 'boolean',
        ]);

        $validated['shipping_zone_id'] = $zoneId;
        $rate = ShippingRate::create($validated);

        return $this->created($rate);
    }
}
