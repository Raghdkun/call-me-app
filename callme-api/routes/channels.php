<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
*/

Broadcast::channel('orders.{customerId}', function ($user, $customerId) {
    return $user->id === $customerId;
});

Broadcast::channel('notifications.{userId}', function ($user, $userId) {
    return $user->id === $userId;
});

Broadcast::channel('orders', function () {
    return true; // Admin channel — further auth in middleware
});

Broadcast::channel('inventory', function () {
    return true; // Admin channel
});

Broadcast::channel('inventory.alerts', function () {
    return true; // Admin channel
});

Broadcast::channel('payments', function () {
    return true; // Admin channel
});
