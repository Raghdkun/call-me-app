<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Auth Service Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration for the external Go auth service that handles JWT
    | signing. The Laravel backend validates tokens using the public key.
    |
    */

    'public_key_path' => env('AUTH_PUBLIC_KEY_PATH', base_path('../docker/keys/public.pem')),

    'base_url' => env('AUTH_SERVICE_URL', 'http://auth-service:8081'),

    'internal_api_key' => env('AUTH_INTERNAL_API_KEY', ''),

    'token' => [
        'issuer' => env('JWT_ISSUER', 'callme-auth'),
        'audience' => env('JWT_AUDIENCE', 'callme-api'),
    ],
];
