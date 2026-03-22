<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customers = Customer::query()
            ->when($request->input('search'), fn ($q, $search) =>
                $q->where('first_name', 'ilike', "%{$search}%")
                  ->orWhere('last_name', 'ilike', "%{$search}%")
                  ->orWhere('email', 'ilike', "%{$search}%")
            )
            ->withCount('orders')
            ->latest()
            ->paginate($request->input('per_page', 20));

        return $this->paginated($customers);
    }

    public function show(string $id): JsonResponse
    {
        $customer = Customer::with(['addresses', 'orders' => fn ($q) => $q->latest()->limit(10)])
            ->withCount('orders')
            ->findOrFail($id);

        return $this->success($customer);
    }

    public function profile(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $customer = Customer::where('user_id', $userId)
            ->with(['addresses', 'defaultAddress'])
            ->firstOrFail();

        return $this->success($customer);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $userId = $request->attributes->get('user_id');

        $customer = Customer::where('user_id', $userId)->firstOrFail();

        $validated = $request->validate([
            'first_name' => 'string|max:100',
            'last_name' => 'string|max:100',
            'phone' => 'nullable|string|max:20',
            'avatar' => 'nullable|string',
            'locale' => 'in:en,ar',
            'currency' => 'string|max:3',
        ]);

        $customer->update($validated);

        return $this->success($customer);
    }
}
