<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AuthClientService
{
    private string $baseUrl;
    private string $apiKey;

    public function __construct()
    {
        $this->baseUrl = rtrim(config('auth-service.base_url'), '/');
        $this->apiKey = config('auth-service.internal_api_key');
    }

    public function getUser(string $userId): ?array
    {
        try {
            $response = $this->internalRequest()
                ->get("{$this->baseUrl}/api/internal/users/{$userId}");

            if ($response->successful()) {
                return $response->json('data');
            }

            return null;
        } catch (\Throwable $e) {
            Log::error('Auth service request failed', [
                'method' => 'getUser',
                'user_id' => $userId,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    public function getUsersByIds(array $userIds): array
    {
        try {
            $response = $this->internalRequest()
                ->post("{$this->baseUrl}/api/internal/users/batch", [
                    'user_ids' => $userIds,
                ]);

            if ($response->successful()) {
                return $response->json('data', []);
            }

            return [];
        } catch (\Throwable $e) {
            Log::error('Auth service batch request failed', [
                'method' => 'getUsersByIds',
                'error' => $e->getMessage(),
            ]);
            return [];
        }
    }

    public function assignRole(string $userId, string $roleName): bool
    {
        try {
            $response = $this->internalRequest()
                ->post("{$this->baseUrl}/api/internal/users/{$userId}/roles", [
                    'role' => $roleName,
                ]);

            return $response->successful();
        } catch (\Throwable $e) {
            Log::error('Auth service role assignment failed', [
                'user_id' => $userId,
                'role' => $roleName,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    private function internalRequest()
    {
        return Http::withHeaders([
            'X-Internal-API-Key' => $this->apiKey,
            'Accept' => 'application/json',
        ])->timeout(10);
    }
}
