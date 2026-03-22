<?php

namespace App\Observers;

use App\Events\OrderStatusUpdated;
use App\Jobs\ProcessOrder;
use App\Jobs\SendOrderConfirmation;
use App\Models\Order;

class OrderObserver
{
    public function created(Order $order): void
    {
        ProcessOrder::dispatch($order);
        SendOrderConfirmation::dispatch($order);
    }

    public function updated(Order $order): void
    {
        if ($order->isDirty('status')) {
            $oldStatus = $order->getOriginal('status');
            $newStatus = $order->status;

            event(new OrderStatusUpdated($order, $oldStatus, $newStatus));
        }
    }
}
