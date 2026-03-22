<?php

namespace Database\Seeders;

use App\Models\FeatureToggle;
use Illuminate\Database\Seeder;

class FeatureToggleSeeder extends Seeder
{
    public function run(): void
    {
        $toggles = [
            ['key' => 'taxes', 'name' => 'Tax Calculation', 'description' => 'Enable tax calculation on orders and POS', 'is_enabled' => true, 'group_name' => 'checkout', 'config' => ['default_rate' => 0.08, 'inclusive' => false, 'display_in_cart' => true], 'target_apps' => ['web', 'mobile', 'pos', 'dashboard']],
            ['key' => 'coupons', 'name' => 'Coupons & Discounts', 'description' => 'Enable coupon codes and promotional discounts', 'is_enabled' => true, 'group_name' => 'checkout', 'config' => ['max_per_order' => 1, 'allow_stacking' => false], 'target_apps' => ['web', 'mobile', 'pos', 'dashboard']],
            ['key' => 'reviews', 'name' => 'Product Reviews', 'description' => 'Allow customers to leave product reviews', 'is_enabled' => true, 'group_name' => 'catalog', 'config' => ['require_approval' => true, 'require_purchase' => true, 'allow_images' => true], 'target_apps' => ['web', 'mobile', 'dashboard']],
            ['key' => 'wishlist', 'name' => 'Wishlist', 'description' => 'Enable product wishlist for customers', 'is_enabled' => true, 'group_name' => 'catalog', 'config' => [], 'target_apps' => ['web', 'mobile']],
            ['key' => 'cod', 'name' => 'Cash on Delivery', 'description' => 'Allow Cash on Delivery payment method', 'is_enabled' => true, 'group_name' => 'checkout', 'config' => ['extra_fee' => 0], 'target_apps' => ['web', 'mobile', 'pos']],
            ['key' => 'stripe', 'name' => 'Stripe Payments', 'description' => 'Enable Stripe card payment processing', 'is_enabled' => true, 'group_name' => 'checkout', 'config' => [], 'target_apps' => ['web', 'mobile', 'dashboard']],
            ['key' => 'shipping_calculation', 'name' => 'Shipping Calculation', 'description' => 'Enable shipping zone-based rate calculation', 'is_enabled' => true, 'group_name' => 'checkout', 'config' => ['free_shipping_threshold' => 50], 'target_apps' => ['web', 'mobile', 'pos', 'dashboard']],
            ['key' => 'newsletter', 'name' => 'Newsletter Signup', 'description' => 'Show newsletter signup forms', 'is_enabled' => true, 'group_name' => 'catalog', 'config' => [], 'target_apps' => ['web', 'mobile']],
            ['key' => 'barcode_scanner', 'name' => 'Barcode Scanner', 'description' => 'Enable barcode scanning in POS and mobile', 'is_enabled' => true, 'group_name' => 'pos', 'config' => [], 'target_apps' => ['pos', 'mobile']],
            ['key' => 'pos_offline', 'name' => 'POS Offline Mode', 'description' => 'Enable offline sales capability in POS', 'is_enabled' => true, 'group_name' => 'pos', 'config' => ['max_offline_hours' => 24], 'target_apps' => ['pos']],
            ['key' => 'push_notifications', 'name' => 'Push Notifications', 'description' => 'Enable FCM push notifications', 'is_enabled' => true, 'group_name' => 'general', 'config' => [], 'target_apps' => ['web', 'mobile', 'dashboard', 'pos']],
            ['key' => 'multi_language', 'name' => 'Multi-Language', 'description' => 'Enable AR/EN localization', 'is_enabled' => true, 'group_name' => 'general', 'config' => ['default_locale' => 'en', 'available_locales' => ['en', 'ar']], 'target_apps' => ['web', 'mobile', 'dashboard', 'pos']],
            ['key' => 'google_maps', 'name' => 'Google Maps', 'description' => 'Use Google Maps instead of OpenStreetMap', 'is_enabled' => false, 'group_name' => 'general', 'config' => ['api_key' => ''], 'target_apps' => ['web', 'mobile']],
            ['key' => 'product_comparison', 'name' => 'Product Comparison', 'description' => 'Allow customers to compare products side by side', 'is_enabled' => false, 'group_name' => 'catalog', 'config' => ['max_items' => 4], 'target_apps' => ['web', 'mobile']],
            ['key' => 'live_chat', 'name' => 'Live Chat', 'description' => 'Enable customer live chat support', 'is_enabled' => false, 'group_name' => 'general', 'config' => ['provider' => ''], 'target_apps' => ['web', 'mobile']],
        ];

        foreach ($toggles as $index => $toggle) {
            FeatureToggle::updateOrCreate(
                ['key' => $toggle['key']],
                array_merge($toggle, ['sort_order' => $index + 1])
            );
        }
    }
}
