<?php

return [
    /*
    |--------------------------------------------------------------------------
    | CallMe Application Settings
    |--------------------------------------------------------------------------
    */

    'name' => env('CALLME_APP_NAME', 'CallMe'),

    'currency' => [
        'default' => env('DEFAULT_CURRENCY', 'IQD'),
        'supported' => explode(',', env('SUPPORTED_CURRENCIES', 'IQD,USD')),
        'cache_ttl' => env('CURRENCY_CACHE_TTL', 3600), // seconds
    ],

    'locale' => [
        'default' => env('DEFAULT_LOCALE', 'en'),
        'supported' => ['en', 'ar'],
        'rtl' => ['ar'],
    ],

    'pagination' => [
        'default_per_page' => env('DEFAULT_PER_PAGE', 15),
        'max_per_page' => env('MAX_PER_PAGE', 100),
    ],

    'media' => [
        'max_upload_size' => env('MAX_UPLOAD_SIZE', 10240), // KB
        'allowed_types' => ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'],
        'image_sizes' => [
            'thumb' => [150, 150],
            'small' => [300, 300],
            'medium' => [600, 600],
            'large' => [1200, 1200],
        ],
    ],

    'orders' => [
        'prefix' => env('ORDER_PREFIX', 'CM'),
        'statuses' => [
            'pending',
            'confirmed',
            'processing',
            'shipped',
            'delivered',
            'cancelled',
            'refunded',
        ],
    ],

    'pos' => [
        'receipt_prefix' => env('POS_RECEIPT_PREFIX', 'POS'),
    ],

    'deep_links' => [
        'base_url' => env('DEEP_LINK_BASE_URL', 'https://callme.iq/link'),
        'android_package' => env('ANDROID_PACKAGE_NAME', 'iq.callme.app'),
        'ios_bundle' => env('IOS_BUNDLE_ID', 'iq.callme.app'),
        'ios_app_store_id' => env('IOS_APP_STORE_ID', ''),
    ],
];
