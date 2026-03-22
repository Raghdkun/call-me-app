<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\FeatureToggleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FeatureToggleController extends Controller
{
    public function __construct(
        private FeatureToggleService $featureToggleService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $app = $request->input('app');
        $features = $this->featureToggleService->getAll($app);

        return $this->success($features);
    }

    public function show(string $feature): JsonResponse
    {
        $enabled = $this->featureToggleService->isEnabled($feature);
        $config = $this->featureToggleService->getConfig($feature);

        return $this->success([
            'feature' => $feature,
            'enabled' => $enabled,
            'config' => $config,
        ]);
    }

    public function toggle(Request $request, string $feature): JsonResponse
    {
        $validated = $request->validate([
            'enabled' => 'required|boolean',
        ]);

        $this->featureToggleService->toggle($feature, $validated['enabled']);

        return $this->success([
            'feature' => $feature,
            'enabled' => $validated['enabled'],
        ]);
    }

    public function bulkUpdate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'features' => 'required|array',
            'features.*.feature' => 'required|string',
            'features.*.enabled' => 'required|boolean',
        ]);

        $this->featureToggleService->bulkUpdate($validated['features']);

        return $this->success(['message' => 'Features updated']);
    }
}
