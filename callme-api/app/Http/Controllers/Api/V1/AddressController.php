<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Address;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customer = $this->getCustomer($request);
        $addresses = $customer->addresses()->orderByDesc('is_default')->get();

        return $this->success($addresses);
    }

    public function store(Request $request): JsonResponse
    {
        $customer = $this->getCustomer($request);

        $validated = $request->validate([
            'label' => 'nullable|string|max:50',
            'first_name' => 'required|string|max:100',
            'last_name' => 'required|string|max:100',
            'phone' => 'required|string|max:20',
            'street' => 'required|string|max:255',
            'street2' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'required|string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'is_default' => 'boolean',
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
        ]);

        if ($request->boolean('is_default')) {
            $customer->addresses()->update(['is_default' => false]);
        }

        $address = $customer->addresses()->create($validated);

        return $this->created($address);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $customer = $this->getCustomer($request);
        $address = $customer->addresses()->findOrFail($id);

        $validated = $request->validate([
            'label' => 'nullable|string|max:50',
            'first_name' => 'string|max:100',
            'last_name' => 'string|max:100',
            'phone' => 'string|max:20',
            'street' => 'string|max:255',
            'street2' => 'nullable|string|max:255',
            'city' => 'string|max:100',
            'state' => 'nullable|string|max:100',
            'country' => 'string|max:100',
            'postal_code' => 'nullable|string|max:20',
            'lat' => 'nullable|numeric',
            'lng' => 'nullable|numeric',
        ]);

        $address->update($validated);

        return $this->success($address);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $customer = $this->getCustomer($request);
        $customer->addresses()->findOrFail($id)->delete();

        return $this->noContent();
    }

    public function setDefault(Request $request, string $id): JsonResponse
    {
        $customer = $this->getCustomer($request);

        $customer->addresses()->update(['is_default' => false]);
        $customer->addresses()->findOrFail($id)->update(['is_default' => true]);

        return $this->success(['message' => 'Default address updated']);
    }

    private function getCustomer(Request $request): Customer
    {
        $userId = $request->attributes->get('user_id');
        return Customer::where('user_id', $userId)->firstOrFail();
    }
}
