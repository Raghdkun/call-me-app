<?php

return [
    /*
    |--------------------------------------------------------------------------
    | FCM (Firebase Cloud Messaging) Configuration
    |--------------------------------------------------------------------------
    */

    'credentials_path' => env('FCM_CREDENTIALS_PATH', base_path('firebase-credentials.json')),

    'project_id' => env('FCM_PROJECT_ID', ''),

    'channels' => [
        'orders' => 'callme_orders',
        'promotions' => 'callme_promotions',
        'general' => 'callme_general',
    ],
];
