<?php

namespace App\Http\Middleware;

use App\Services\FeatureToggleService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckFeature
{
    public function __construct(
        private readonly FeatureToggleService $featureToggleService
    ) {}

    /**
     * Handle an incoming request.
     * Check if a feature is enabled before allowing access.
     * Usage: middleware('feature:pos_module') or middleware('feature:wishlist')
     */
    public function handle(Request $request, Closure $next, string $feature): Response
    {
        if (!$this->featureToggleService->isEnabled($feature)) {
            return response()->json([
                'success' => false,
                'message' => "Feature '{$feature}' is not available",
                'error_code' => 'FEATURE_DISABLED',
                'timestamp' => now()->toISOString(),
            ], 403);
        }

        return $next($request);
    }
}
