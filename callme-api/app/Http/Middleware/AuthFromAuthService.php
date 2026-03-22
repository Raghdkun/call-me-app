<?php

namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuthFromAuthService
{
    /**
     * Handle an incoming request by validating the JWT from the auth service.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $token = $this->extractToken($request);

        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication required',
                'error_code' => 'UNAUTHENTICATED',
                'timestamp' => now()->toISOString(),
            ], 401);
        }

        try {
            $publicKey = file_get_contents(config('auth-service.public_key_path'));

            if (!$publicKey) {
                throw new \RuntimeException('Public key not found');
            }

            $decoded = JWT::decode($token, new Key($publicKey, 'RS256'));
            $payload = (array) $decoded;

            // Validate required claims
            if (!isset($payload['sub']) || !isset($payload['type']) || $payload['type'] !== 'access') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid token type',
                    'error_code' => 'INVALID_TOKEN',
                    'timestamp' => now()->toISOString(),
                ], 401);
            }

            // Attach authenticated user data to request
            $request->merge([
                'auth_user' => [
                    'id' => $payload['sub'],
                    'email' => $payload['email'] ?? null,
                    'roles' => $payload['roles'] ?? [],
                    'permissions' => $payload['permissions'] ?? [],
                ],
            ]);

            // Also set as request attribute for easy access
            $request->attributes->set('auth_user_id', $payload['sub']);
            $request->attributes->set('auth_user_email', $payload['email'] ?? null);
            $request->attributes->set('auth_user_roles', $payload['roles'] ?? []);
            $request->attributes->set('auth_user_permissions', $payload['permissions'] ?? []);

        } catch (\Firebase\JWT\ExpiredException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Token has expired',
                'error_code' => 'TOKEN_EXPIRED',
                'timestamp' => now()->toISOString(),
            ], 401);
        } catch (\Firebase\JWT\SignatureInvalidException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid token signature',
                'error_code' => 'INVALID_TOKEN',
                'timestamp' => now()->toISOString(),
            ], 401);
        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication failed',
                'error_code' => 'AUTH_ERROR',
                'timestamp' => now()->toISOString(),
            ], 401);
        }

        return $next($request);
    }

    /**
     * Extract the Bearer token from the request.
     */
    private function extractToken(Request $request): ?string
    {
        $header = $request->header('Authorization');

        if ($header && str_starts_with($header, 'Bearer ')) {
            return substr($header, 7);
        }

        return null;
    }
}
