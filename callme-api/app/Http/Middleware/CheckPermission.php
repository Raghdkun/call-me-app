<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    /**
     * Handle an incoming request.
     * Supports single permission or OR logic with | separator.
     * Usage: middleware('permission:products.view') or middleware('permission:products.view|products.edit')
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $authUser = $request->input('auth_user');

        if (!$authUser) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication required',
                'error_code' => 'UNAUTHENTICATED',
                'timestamp' => now()->toISOString(),
            ], 401);
        }

        $userPermissions = $authUser['permissions'] ?? [];

        // Support OR logic with | separator
        $requiredPermissions = explode('|', $permission);

        // Check if user has at least one of the required permissions
        foreach ($requiredPermissions as $perm) {
            if (in_array(trim($perm), $userPermissions, true)) {
                return $next($request);
            }
        }

        // Also check for wildcard permissions (e.g., 'products.*' matches 'products.view')
        foreach ($requiredPermissions as $perm) {
            $perm = trim($perm);
            $parts = explode('.', $perm);
            if (count($parts) === 2) {
                $wildcard = $parts[0] . '.*';
                if (in_array($wildcard, $userPermissions, true)) {
                    return $next($request);
                }
            }
        }

        // Super admin bypass
        $roles = $authUser['roles'] ?? [];
        if (in_array('super_admin', $roles, true)) {
            return $next($request);
        }

        return response()->json([
            'success' => false,
            'message' => 'Insufficient permissions',
            'error_code' => 'FORBIDDEN',
            'timestamp' => now()->toISOString(),
        ], 403);
    }
}
