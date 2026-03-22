<?php

namespace App\Jobs;

use App\Models\Notification;
use App\Models\Order;
use App\Events\NewNotification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class SendOrderConfirmation implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public Order $order
    ) {}

    public function handle(): void
    {
        $customer = $this->order->customer;
        if (!$customer) {
            return;
        }

        $notification = Notification::create([
            'user_id' => $customer->user_id,
            'type' => 'order_confirmation',
            'title' => 'Order Confirmed',
            'body' => "Your order #{$this->order->order_number} has been placed successfully. Total: {$this->order->total_amount} {$this->order->currency}",
            'data' => [
                'order_id' => $this->order->id,
                'order_number' => $this->order->order_number,
            ],
            'channels' => ['database', 'push'],
        ]);

        event(new NewNotification($notification));

        // Dispatch push notification
        SendPushNotification::dispatch($notification);
    }
}
