<?php

return [
    /*
    |--------------------------------------------------------------------------
    | NATS Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for the NATS messaging server used for
    | inter-service communication between auth service and backend.
    |
    */

    'host' => env('NATS_HOST', 'nats'),
    'port' => env('NATS_PORT', 4222),
    'user' => env('NATS_USER', ''),
    'password' => env('NATS_PASSWORD', ''),

    'subjects' => [
        'user_registered' => 'auth.user.registered',
        'user_updated' => 'auth.user.updated',
        'user_deleted' => 'auth.user.deleted',
        'password_reset' => 'auth.user.password_reset',
        'order_created' => 'shop.order.created',
        'order_updated' => 'shop.order.updated',
        'payment_received' => 'shop.payment.received',
        'inventory_low' => 'shop.inventory.low',
    ],
];
