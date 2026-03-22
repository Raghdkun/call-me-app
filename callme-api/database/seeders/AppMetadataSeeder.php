<?php

namespace Database\Seeders;

use App\Models\AppMetadata;
use Illuminate\Database\Seeder;

class AppMetadataSeeder extends Seeder
{
    public function run(): void
    {
        $apps = [
            ['app_id' => 'web', 'app_name' => 'Call Me', 'app_short_name' => 'CallMe', 'description' => 'Your one-stop shop for phones and tech', 'theme_color' => '#3B82F6', 'background_color' => '#FFFFFF'],
            ['app_id' => 'mobile', 'app_name' => 'Call Me', 'app_short_name' => 'CallMe', 'description' => 'Your one-stop shop for phones and tech', 'theme_color' => '#3B82F6', 'background_color' => '#FFFFFF'],
            ['app_id' => 'dashboard', 'app_name' => 'Call Me Dashboard', 'app_short_name' => 'Dashboard', 'description' => 'Call Me Admin Dashboard', 'theme_color' => '#1F2937', 'background_color' => '#F9FAFB'],
            ['app_id' => 'pos', 'app_name' => 'Call Me POS', 'app_short_name' => 'POS', 'description' => 'Call Me Point of Sale', 'theme_color' => '#059669', 'background_color' => '#FFFFFF'],
        ];

        foreach ($apps as $app) {
            AppMetadata::updateOrCreate(
                ['app_id' => $app['app_id']],
                $app
            );
        }
    }
}
