<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

class GenerateDeepLinkFiles extends Command
{
    protected $signature = 'deeplink:generate {--type=all : Type to generate (apple|android|all)}';
    protected $description = 'Generate deep link verification files for iOS and Android';

    public function handle(): int
    {
        $type = $this->option('type');

        if (in_array($type, ['apple', 'all'])) {
            $this->generateAppleAppSiteAssociation();
        }

        if (in_array($type, ['android', 'all'])) {
            $this->generateAndroidAssetLinks();
        }

        return self::SUCCESS;
    }

    private function generateAppleAppSiteAssociation(): void
    {
        $teamId = config('deeplinks.apple_team_id', 'TEAM_ID');
        $bundleId = config('deeplinks.apple_bundle_id', 'com.callme.app');
        $paths = config('deeplinks.linkable_paths', [
            '/products/*',
            '/categories/*',
            '/collections/*',
            '/brands/*',
            '/orders/*',
            '/cart',
            '/wishlist',
            '/profile',
            '/search*',
        ]);

        $data = [
            'applinks' => [
                'apps' => [],
                'details' => [
                    [
                        'appID' => "{$teamId}.{$bundleId}",
                        'paths' => $paths,
                    ],
                ],
            ],
        ];

        Storage::disk('local')->put(
            'deep-links/apple-app-site-association',
            json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
        );

        $this->info('Apple App Site Association file generated.');
    }

    private function generateAndroidAssetLinks(): void
    {
        $packageName = config('deeplinks.android_package_name', 'com.callme.app');
        $fingerprints = config('deeplinks.android_sha256_fingerprints', []);

        $data = [
            [
                'relation' => ['delegate_permission/common.handle_all_urls'],
                'target' => [
                    'namespace' => 'android_app',
                    'package_name' => $packageName,
                    'sha256_cert_fingerprints' => $fingerprints,
                ],
            ],
        ];

        Storage::disk('local')->put(
            'deep-links/assetlinks.json',
            json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES)
        );

        $this->info('Android Asset Links file generated.');
    }
}
