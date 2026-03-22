<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['group_name' => 'general', 'key' => 'store_name', 'value' => 'Call Me', 'type' => 'string', 'is_public' => true, 'description' => 'Store name'],
            ['group_name' => 'general', 'key' => 'store_email', 'value' => 'info@callme.com', 'type' => 'string', 'is_public' => false, 'description' => 'Store email'],
            ['group_name' => 'general', 'key' => 'store_phone', 'value' => '+1234567890', 'type' => 'string', 'is_public' => true, 'description' => 'Store phone'],
            ['group_name' => 'general', 'key' => 'store_address', 'value' => '', 'type' => 'string', 'is_public' => true, 'description' => 'Store physical address'],
            ['group_name' => 'general', 'key' => 'store_currency', 'value' => 'USD', 'type' => 'string', 'is_public' => true, 'description' => 'Store currency'],
            ['group_name' => 'general', 'key' => 'store_currency_symbol', 'value' => '$', 'type' => 'string', 'is_public' => true, 'description' => 'Currency symbol'],
            ['group_name' => 'general', 'key' => 'store_locale', 'value' => 'en', 'type' => 'string', 'is_public' => true, 'description' => 'Default locale'],
            ['group_name' => 'general', 'key' => 'store_timezone', 'value' => 'UTC', 'type' => 'string', 'is_public' => false, 'description' => 'Timezone'],
            ['group_name' => 'payment', 'key' => 'stripe_enabled', 'value' => 'true', 'type' => 'boolean', 'is_public' => false, 'description' => 'Enable Stripe payments'],
            ['group_name' => 'payment', 'key' => 'cod_enabled', 'value' => 'true', 'type' => 'boolean', 'is_public' => false, 'description' => 'Enable Cash on Delivery'],
            ['group_name' => 'payment', 'key' => 'cod_extra_fee', 'value' => '0', 'type' => 'number', 'is_public' => false, 'description' => 'COD extra fee'],
            ['group_name' => 'shipping', 'key' => 'free_shipping_threshold', 'value' => '50', 'type' => 'number', 'is_public' => true, 'description' => 'Free shipping minimum'],
            ['group_name' => 'shipping', 'key' => 'default_weight_unit', 'value' => 'g', 'type' => 'string', 'is_public' => false, 'description' => 'Default weight unit'],
            ['group_name' => 'seo', 'key' => 'meta_title', 'value' => 'Call Me - Tech Store', 'type' => 'string', 'is_public' => true, 'description' => 'Default page title'],
            ['group_name' => 'seo', 'key' => 'meta_description', 'value' => 'Your one-stop shop for phones, accessories, and tech', 'type' => 'string', 'is_public' => true, 'description' => 'Default meta description'],
            ['group_name' => 'inventory', 'key' => 'low_stock_threshold', 'value' => '5', 'type' => 'number', 'is_public' => false, 'description' => 'Default low stock alert threshold'],
            ['group_name' => 'inventory', 'key' => 'track_inventory', 'value' => 'true', 'type' => 'boolean', 'is_public' => false, 'description' => 'Enable inventory tracking'],
        ];

        foreach ($settings as $setting) {
            Setting::updateOrCreate(
                ['key' => $setting['key']],
                $setting
            );
        }
    }
}
