<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
*/

uses(TestCase::class, RefreshDatabase::class)->in('Feature');
uses(TestCase::class, RefreshDatabase::class)->in('Unit');

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
*/

/**
 * Create an authenticated user with specific permissions for testing.
 */
function actingAsUser(array $permissions = []): \Illuminate\Testing\TestResponse|Tests\TestCase
{
    $user = (object) [
        'id' => 'test-user-uuid',
        'email' => 'test@example.com',
        'name' => 'Test User',
        'permissions' => $permissions,
        'roles' => ['admin'],
    ];

    return test()->withHeader('Authorization', 'Bearer test-token')
        ->withHeader('X-Test-Auth-User', json_encode($user));
}
