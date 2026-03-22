<?php

namespace Database\Seeders;

use App\Models\ThemeConfig;
use Illuminate\Database\Seeder;

class ThemeSeeder extends Seeder
{
    public function run(): void
    {
        ThemeConfig::updateOrCreate(
            ['app_id' => 'web'],
            [
                'config' => [
                    'primary_color' => '#3B82F6',
                    'secondary_color' => '#10B981',
                    'accent_color' => '#F59E0B',
                    'background_color' => '#FFFFFF',
                    'surface_color' => '#F9FAFB',
                    'text_color' => '#1F2937',
                    'text_secondary_color' => '#6B7280',
                    'border_color' => '#E5E7EB',
                    'error_color' => '#EF4444',
                    'success_color' => '#10B981',
                    'warning_color' => '#F59E0B',
                    'info_color' => '#3B82F6',
                    'font_family' => 'Inter',
                    'heading_font' => 'Inter',
                    'border_radius' => '8px',
                    'button_radius' => '8px',
                ],
                'is_active' => true,
            ]
        );

        ThemeConfig::updateOrCreate(
            ['app_id' => 'mobile'],
            [
                'config' => [
                    'primary_color' => '#3B82F6',
                    'secondary_color' => '#10B981',
                    'accent_color' => '#F59E0B',
                    'background_color' => '#FFFFFF',
                    'surface_color' => '#F9FAFB',
                    'text_color' => '#1F2937',
                    'font_family' => 'Inter',
                ],
                'is_active' => true,
            ]
        );
    }
}
