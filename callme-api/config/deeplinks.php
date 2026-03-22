<?php

return [
    'apple_team_id' => env('DEEPLINK_APPLE_TEAM_ID', 'TEAM_ID'),
    'apple_bundle_id' => env('DEEPLINK_APPLE_BUNDLE_ID', 'com.callme.app'),
    'android_package_name' => env('DEEPLINK_ANDROID_PACKAGE', 'com.callme.app'),
    'android_sha256_fingerprints' => array_filter(
        explode(',', env('DEEPLINK_ANDROID_SHA256', ''))
    ),
    'linkable_paths' => [
        '/products/*',
        '/categories/*',
        '/collections/*',
        '/brands/*',
        '/orders/*',
        '/cart',
        '/wishlist',
        '/profile',
        '/search*',
    ],
];
