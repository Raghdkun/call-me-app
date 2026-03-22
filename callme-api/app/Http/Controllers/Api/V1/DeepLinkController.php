<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeepLinkController extends Controller
{
    public function resolve(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'url' => 'required|url',
        ]);

        $url = $validated['url'];
        $parsed = parse_url($url);
        $path = $parsed['path'] ?? '';

        $route = $this->matchRoute($path);

        return $this->success($route);
    }

    public function appleAppSiteAssociation(): JsonResponse
    {
        $data = [
            'applinks' => [
                'apps' => [],
                'details' => [
                    [
                        'appID' => config('callme.deep_links.ios.team_id') . '.' . config('callme.deep_links.ios.bundle_id'),
                        'paths' => [
                            '/products/*',
                            '/categories/*',
                            '/orders/*',
                            '/collections/*',
                        ],
                    ],
                ],
            ],
        ];

        return response()->json($data);
    }

    public function assetLinks(): JsonResponse
    {
        $data = [
            [
                'relation' => ['delegate_permission/common.handle_all_urls'],
                'target' => [
                    'namespace' => 'android_app',
                    'package_name' => config('callme.deep_links.android.package_name'),
                    'sha256_cert_fingerprints' => [
                        config('callme.deep_links.android.sha256_cert'),
                    ],
                ],
            ],
        ];

        return response()->json($data);
    }

    private function matchRoute(string $path): array
    {
        $segments = array_values(array_filter(explode('/', $path)));

        return match (true) {
            count($segments) >= 2 && $segments[0] === 'products' => [
                'type' => 'product',
                'slug' => $segments[1],
                'screen' => 'ProductDetail',
            ],
            count($segments) >= 2 && $segments[0] === 'categories' => [
                'type' => 'category',
                'slug' => $segments[1],
                'screen' => 'CategoryProducts',
            ],
            count($segments) >= 2 && $segments[0] === 'orders' => [
                'type' => 'order',
                'id' => $segments[1],
                'screen' => 'OrderDetail',
            ],
            count($segments) >= 2 && $segments[0] === 'collections' => [
                'type' => 'collection',
                'slug' => $segments[1],
                'screen' => 'CollectionDetail',
            ],
            default => [
                'type' => 'unknown',
                'path' => $path,
                'screen' => 'Home',
            ],
        };
    }
}
