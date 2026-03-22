<?php

use App\Models\Order;
use App\Models\Customer;
use App\Models\OrderItem;

it('generates unique order numbers', function () {
    $num1 = Order::generateOrderNumber();
    $num2 = Order::generateOrderNumber();

    expect($num1)->toStartWith('CM-')
        ->and($num2)->toStartWith('CM-')
        ->and($num1)->not->toBe($num2);
});

it('is cancellable when status is pending or confirmed', function () {
    $pending = Order::factory()->create(['status' => 'pending']);
    $confirmed = Order::factory()->create(['status' => 'confirmed']);
    $shipped = Order::factory()->create(['status' => 'shipped']);

    expect($pending->isCancellable)->toBeTrue()
        ->and($confirmed->isCancellable)->toBeTrue()
        ->and($shipped->isCancellable)->toBeFalse();
});

it('has many items', function () {
    $order = Order::factory()->create();
    OrderItem::factory()->count(3)->create(['order_id' => $order->id]);

    expect($order->items)->toHaveCount(3);
});

it('belongs to a customer', function () {
    $customer = Customer::factory()->create();
    $order = Order::factory()->create(['customer_id' => $customer->id]);

    expect($order->customer)->toBeInstanceOf(Customer::class);
});
