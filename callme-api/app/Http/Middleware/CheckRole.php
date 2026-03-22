<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     * Supports single role or OR logic with | separator.
     * Usage: middleware('role:admin') or middleware('role:admin|manager')
     */
    public function handle(Request $request, Closure $next, string $role): Response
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

        $userRoles = $authUser['roles'] ?? [];

        // Super admin bypass
        if (in_array('super_admin', $userRoles, true)) {
            return $next($request);
        }

        // Support OR logic with | separator
        $requiredRoles = explode('|', $role);

        foreach ($requiredRoles as $r) {
            if (in_array(trim($r), $userRoles, true)) {
                return $next($request);
            }
        }

        return response()->json([
            'success' => false,
            'message' => 'Insufficient role',
            'error_code' => 'FORBIDDEN',
            'timestamp' => now()->toISOString(),
        ], 403);
    }
}
