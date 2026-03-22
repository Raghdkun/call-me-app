<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Inventory;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductSpecification;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        // Fetch categories and brands by slug
        $categories = DB::table('categories')->pluck('id', 'slug');
        $brands     = DB::table('brands')->pluck('id', 'slug');

        $products = $this->getProducts($categories, $brands);

        foreach ($products as $data) {
            $variants = $data['variants'] ?? [];
            $images   = $data['images'] ?? [];
            $specs    = $data['specifications'] ?? [];
            unset($data['variants'], $data['images'], $data['specifications']);

            $product = Product::updateOrCreate(
                ['slug' => $data['slug']],
                $data
            );

            // Images
            if (!$product->images()->exists()) {
                foreach ($images as $i => $img) {
                    ProductImage::create([
                        'product_id' => $product->id,
                        'url'        => $img['url'],
                        'alt_text'   => $img['alt'] ?? $product->name,
                        'sort_order' => $i,
                        'is_primary' => $i === 0,
                    ]);
                }
            }

            // Specifications
            if (!$product->specifications()->exists()) {
                foreach ($specs as $j => $spec) {
                    ProductSpecification::create([
                        'product_id' => $product->id,
                        'group_name' => $spec['group'],
                        'key'        => $spec['key'],
                        'value'      => $spec['value'],
                        'sort_order' => $j,
                    ]);
                }
            }

            // Variants + Inventory
            if (!$product->variants()->exists()) {
                foreach ($variants as $k => $v) {
                    $stock = $v['stock'] ?? 50;
                    unset($v['stock']);
                    $v['product_id'] = $product->id;
                    $v['sort_order'] = $k;

                    $variant = ProductVariant::create($v);

                    Inventory::create([
                        'product_variant_id' => $variant->id,
                        'quantity'           => $stock,
                        'reserved_quantity'  => 0,
                        'low_stock_threshold'=> 5,
                        'track_inventory'    => true,
                        'allow_backorder'    => false,
                    ]);
                }
            }
        }

        $this->command->info('Seeded ' . count($products) . ' products with variants, images & inventory.');
    }

    // ──────────────────────────────────────────────────
    //  Product Data — realistic phone/tech accessories
    // ──────────────────────────────────────────────────
    private function getProducts(object $categories, object $brands): array
    {
        return [
            // ─── SMARTPHONES ───
            [
                'name' => 'iPhone 15 Pro Max',
                'slug' => 'iphone-15-pro-max',
                'short_description' => 'Apple\'s flagship with A17 Pro chip, titanium design, and 48MP camera system.',
                'description' => '<p>The iPhone 15 Pro Max features Apple\'s most advanced A17 Pro chip built on 3nm technology, delivering exceptional performance and efficiency. The stunning 6.7-inch Super Retina XDR display with ProMotion and Always-On technology provides an immersive viewing experience.</p><p>The pro camera system includes a 48MP main camera with a 5x optical zoom telephoto lens, making it perfect for photography enthusiasts. With its aerospace-grade titanium frame, USB-C connectivity, and up to 29 hours of video playback, this is Apple\'s most capable iPhone ever.</p>',
                'category_id' => $categories['iphones'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 1199.00,
                'compare_at_price' => 1299.00,
                'cost_price' => 850.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-IP15PM-256',
                'barcode' => '194253939078',
                'weight' => 221,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'meta_title' => 'iPhone 15 Pro Max — Buy Online | Call Me',
                'meta_description' => 'Shop the iPhone 15 Pro Max with A17 Pro chip, titanium design, and 48MP camera. Free shipping available.',
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/ip15pm1/800/800', 'alt' => 'iPhone 15 Pro Max front view'],
                    ['url' => 'https://picsum.photos/seed/ip15pm2/800/800', 'alt' => 'iPhone 15 Pro Max back view'],
                    ['url' => 'https://picsum.photos/seed/ip15pm3/800/800', 'alt' => 'iPhone 15 Pro Max camera detail'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen Size', 'value' => '6.7 inches'],
                    ['group' => 'Display', 'key' => 'Resolution', 'value' => '2796 x 1290 pixels'],
                    ['group' => 'Display', 'key' => 'Panel Type', 'value' => 'Super Retina XDR OLED'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Apple A17 Pro'],
                    ['group' => 'Performance', 'key' => 'RAM', 'value' => '8 GB'],
                    ['group' => 'Camera', 'key' => 'Main Camera', 'value' => '48 MP + 12 MP + 12 MP'],
                    ['group' => 'Camera', 'key' => 'Front Camera', 'value' => '12 MP TrueDepth'],
                    ['group' => 'Battery', 'key' => 'Battery', 'value' => '4441 mAh'],
                    ['group' => 'Connectivity', 'key' => 'Port', 'value' => 'USB-C (USB 3)'],
                    ['group' => 'Build', 'key' => 'Material', 'value' => 'Titanium frame, Ceramic Shield'],
                ],
                'variants' => [
                    ['name' => 'Natural Titanium / 256GB', 'sku' => 'IP15PM-NT-256', 'price' => 1199.00, 'compare_at_price' => 1299.00, 'cost_price' => 850.00, 'options' => json_encode(['color' => 'Natural Titanium', 'storage' => '256GB']), 'is_active' => true, 'stock' => 25],
                    ['name' => 'Blue Titanium / 256GB', 'sku' => 'IP15PM-BT-256', 'price' => 1199.00, 'compare_at_price' => 1299.00, 'cost_price' => 850.00, 'options' => json_encode(['color' => 'Blue Titanium', 'storage' => '256GB']), 'is_active' => true, 'stock' => 18],
                    ['name' => 'Natural Titanium / 512GB', 'sku' => 'IP15PM-NT-512', 'price' => 1399.00, 'compare_at_price' => 1499.00, 'cost_price' => 960.00, 'options' => json_encode(['color' => 'Natural Titanium', 'storage' => '512GB']), 'is_active' => true, 'stock' => 12],
                    ['name' => 'Black Titanium / 1TB', 'sku' => 'IP15PM-BK-1TB', 'price' => 1599.00, 'compare_at_price' => 1699.00, 'cost_price' => 1080.00, 'options' => json_encode(['color' => 'Black Titanium', 'storage' => '1TB']), 'is_active' => true, 'stock' => 8],
                ],
            ],

            [
                'name' => 'Samsung Galaxy S24 Ultra',
                'slug' => 'samsung-galaxy-s24-ultra',
                'short_description' => 'Samsung\'s premium AI-powered smartphone with S Pen and 200MP camera.',
                'description' => '<p>The Galaxy S24 Ultra combines cutting-edge AI features with Samsung\'s most powerful hardware. Galaxy AI transforms your phone experience with real-time translation, AI-powered photo editing, and intelligent search capabilities.</p><p>Featuring a 200MP main camera, 6.8-inch QHD+ Dynamic AMOLED 2X display, and the integrated S Pen, this device is built for creators and professionals. Powered by Snapdragon 8 Gen 3, it handles any task with ease.</p>',
                'category_id' => $categories['android-phones'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 1099.00,
                'compare_at_price' => null,
                'cost_price' => 750.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-S24U-256',
                'barcode' => '887276731070',
                'weight' => 232,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'meta_title' => 'Samsung Galaxy S24 Ultra — Shop Now | Call Me',
                'meta_description' => 'Galaxy S24 Ultra with Galaxy AI, 200MP camera, S Pen. Order online with free shipping.',
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/s24u1/800/800', 'alt' => 'Galaxy S24 Ultra front'],
                    ['url' => 'https://picsum.photos/seed/s24u2/800/800', 'alt' => 'Galaxy S24 Ultra with S Pen'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen Size', 'value' => '6.8 inches'],
                    ['group' => 'Display', 'key' => 'Resolution', 'value' => '3120 x 1440 (QHD+)'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Snapdragon 8 Gen 3'],
                    ['group' => 'Performance', 'key' => 'RAM', 'value' => '12 GB'],
                    ['group' => 'Camera', 'key' => 'Main Camera', 'value' => '200 MP + 50 MP + 12 MP + 10 MP'],
                    ['group' => 'Battery', 'key' => 'Battery', 'value' => '5000 mAh'],
                    ['group' => 'Build', 'key' => 'Material', 'value' => 'Titanium frame, Gorilla Armor'],
                ],
                'variants' => [
                    ['name' => 'Titanium Gray / 256GB', 'sku' => 'S24U-TG-256', 'price' => 1099.00, 'cost_price' => 750.00, 'options' => json_encode(['color' => 'Titanium Gray', 'storage' => '256GB']), 'is_active' => true, 'stock' => 30],
                    ['name' => 'Titanium Violet / 256GB', 'sku' => 'S24U-TV-256', 'price' => 1099.00, 'cost_price' => 750.00, 'options' => json_encode(['color' => 'Titanium Violet', 'storage' => '256GB']), 'is_active' => true, 'stock' => 22],
                    ['name' => 'Titanium Gray / 512GB', 'sku' => 'S24U-TG-512', 'price' => 1259.00, 'cost_price' => 870.00, 'options' => json_encode(['color' => 'Titanium Gray', 'storage' => '512GB']), 'is_active' => true, 'stock' => 15],
                ],
            ],

            [
                'name' => 'Xiaomi 14 Ultra',
                'slug' => 'xiaomi-14-ultra',
                'short_description' => 'Leica-engineered quad camera with Snapdragon 8 Gen 3 for photography perfection.',
                'description' => '<p>The Xiaomi 14 Ultra is the ultimate camera phone, co-engineered with Leica for professional-grade photography. Its 1-inch main sensor captures stunning detail in any lighting condition, while the variable aperture lets you control depth of field like a DSLR.</p><p>Powered by Snapdragon 8 Gen 3 and a massive 5300mAh battery with 90W HyperCharge, it delivers flagship performance all day long.</p>',
                'category_id' => $categories['android-phones'] ?? null,
                'brand_id' => $brands['xiaomi'] ?? null,
                'base_price' => 899.00,
                'compare_at_price' => 999.00,
                'cost_price' => 620.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'XIA-14U-256',
                'weight' => 224,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'is_digital' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/xi14u1/800/800', 'alt' => 'Xiaomi 14 Ultra front'],
                    ['url' => 'https://picsum.photos/seed/xi14u2/800/800', 'alt' => 'Xiaomi 14 Ultra camera'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen Size', 'value' => '6.73 inches'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Snapdragon 8 Gen 3'],
                    ['group' => 'Camera', 'key' => 'Main Camera', 'value' => '50 MP (1" sensor) Leica Summilux'],
                    ['group' => 'Battery', 'key' => 'Battery', 'value' => '5300 mAh, 90W HyperCharge'],
                ],
                'variants' => [
                    ['name' => 'Black / 256GB', 'sku' => 'XI14U-BK-256', 'price' => 899.00, 'compare_at_price' => 999.00, 'cost_price' => 620.00, 'options' => json_encode(['color' => 'Black', 'storage' => '256GB']), 'is_active' => true, 'stock' => 20],
                    ['name' => 'White / 512GB', 'sku' => 'XI14U-WH-512', 'price' => 1049.00, 'compare_at_price' => 1149.00, 'cost_price' => 730.00, 'options' => json_encode(['color' => 'White', 'storage' => '512GB']), 'is_active' => true, 'stock' => 10],
                ],
            ],

            // ─── TABLETS ───
            [
                'name' => 'iPad Air M2 (2024)',
                'slug' => 'ipad-air-m2-2024',
                'short_description' => 'Incredibly thin and powerful with the M2 chip, 11-inch Liquid Retina display.',
                'description' => '<p>The new iPad Air brings the M2 chip\'s incredible power to a thin and light design. With an 11-inch Liquid Retina display featuring P3 wide color, it\'s perfect for creative work, studying, and entertainment.</p><p>Compatible with Apple Pencil Pro and Magic Keyboard, it transforms into the perfect productivity tool. Features Wi-Fi 6E and optional 5G connectivity.</p>',
                'category_id' => $categories['tablets'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 599.00,
                'cost_price' => 420.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-IPAM2-128',
                'weight' => 462,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/ipair1/800/800', 'alt' => 'iPad Air M2'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen Size', 'value' => '11 inches'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Apple M2'],
                    ['group' => 'Performance', 'key' => 'RAM', 'value' => '8 GB'],
                    ['group' => 'Battery', 'key' => 'Battery Life', 'value' => 'Up to 10 hours'],
                ],
                'variants' => [
                    ['name' => 'Starlight / 128GB', 'sku' => 'IPAM2-SL-128', 'price' => 599.00, 'cost_price' => 420.00, 'options' => json_encode(['color' => 'Starlight', 'storage' => '128GB']), 'is_active' => true, 'stock' => 35],
                    ['name' => 'Space Gray / 256GB', 'sku' => 'IPAM2-SG-256', 'price' => 749.00, 'cost_price' => 530.00, 'options' => json_encode(['color' => 'Space Gray', 'storage' => '256GB']), 'is_active' => true, 'stock' => 20],
                ],
            ],

            [
                'name' => 'Samsung Galaxy Tab S9 FE',
                'slug' => 'samsung-galaxy-tab-s9-fe',
                'short_description' => 'Water-resistant tablet with S Pen included, perfect for everyday use.',
                'description' => '<p>The Galaxy Tab S9 FE brings premium features at an accessible price. Its 10.9-inch TFT display is vivid and clear, while the included S Pen lets you take notes, sketch, and annotate with precision.</p><p>IP68 water and dust resistance means you can use it confidently anywhere. With up to 13 hours of battery life and One UI for tablets, it\'s your perfect daily companion.</p>',
                'category_id' => $categories['tablets'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 349.00,
                'compare_at_price' => 449.00,
                'cost_price' => 240.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-TS9FE-128',
                'weight' => 523,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/tabs9fe/800/800', 'alt' => 'Galaxy Tab S9 FE'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen Size', 'value' => '10.9 inches'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Exynos 1380'],
                    ['group' => 'Features', 'key' => 'S Pen', 'value' => 'Included'],
                    ['group' => 'Features', 'key' => 'Water Resistance', 'value' => 'IP68'],
                ],
                'variants' => [
                    ['name' => 'Gray / 128GB', 'sku' => 'TS9FE-GR-128', 'price' => 349.00, 'compare_at_price' => 449.00, 'cost_price' => 240.00, 'options' => json_encode(['color' => 'Gray', 'storage' => '128GB']), 'is_active' => true, 'stock' => 40],
                    ['name' => 'Lavender / 128GB', 'sku' => 'TS9FE-LV-128', 'price' => 349.00, 'compare_at_price' => 449.00, 'cost_price' => 240.00, 'options' => json_encode(['color' => 'Lavender', 'storage' => '128GB']), 'is_active' => true, 'stock' => 28],
                ],
            ],

            // ─── WEARABLES ───
            [
                'name' => 'Apple Watch Series 9',
                'slug' => 'apple-watch-series-9',
                'short_description' => 'The most advanced Apple Watch with double-tap gesture and S9 SiP chip.',
                'description' => '<p>Apple Watch Series 9 runs on the powerful S9 SiP chip, enabling a bright 2000-nit Always-On Retina display, on-device Siri, and the revolutionary double-tap gesture that lets you control your watch without touching the screen.</p><p>Track your health with advanced sensors including blood oxygen, ECG, and temperature sensing. Water-resistant to 50 meters with up to 18 hours of battery life.</p>',
                'category_id' => $categories['wearables'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 399.00,
                'cost_price' => 260.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-AW9-41',
                'weight' => 38,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/aw9/800/800', 'alt' => 'Apple Watch Series 9'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Display', 'value' => 'Always-On Retina LTPO OLED'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Apple S9 SiP'],
                    ['group' => 'Health', 'key' => 'Sensors', 'value' => 'Blood Oxygen, ECG, Heart Rate, Temperature'],
                    ['group' => 'Features', 'key' => 'Water Resistance', 'value' => 'WR50 (50m)'],
                ],
                'variants' => [
                    ['name' => 'Midnight / 41mm GPS', 'sku' => 'AW9-MN-41', 'price' => 399.00, 'cost_price' => 260.00, 'options' => json_encode(['color' => 'Midnight', 'size' => '41mm']), 'is_active' => true, 'stock' => 30],
                    ['name' => 'Starlight / 45mm GPS', 'sku' => 'AW9-SL-45', 'price' => 429.00, 'cost_price' => 280.00, 'options' => json_encode(['color' => 'Starlight', 'size' => '45mm']), 'is_active' => true, 'stock' => 25],
                    ['name' => 'Silver / 45mm GPS+Cellular', 'sku' => 'AW9-SV-45C', 'price' => 529.00, 'cost_price' => 350.00, 'options' => json_encode(['color' => 'Silver', 'size' => '45mm + Cellular']), 'is_active' => true, 'stock' => 15],
                ],
            ],

            [
                'name' => 'Samsung Galaxy Watch6 Classic',
                'slug' => 'samsung-galaxy-watch6-classic',
                'short_description' => 'Premium smartwatch with rotating bezel and advanced health monitoring.',
                'description' => '<p>The Galaxy Watch6 Classic brings back the iconic rotating bezel for intuitive navigation. Its 1.47-inch Super AMOLED display under sapphire crystal glass is both gorgeous and durable.</p><p>Advanced health features include BioActive Sensor for heart rate, blood pressure, and body composition analysis. Run Wear OS with access to thousands of apps.</p>',
                'category_id' => $categories['wearables'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 349.00,
                'compare_at_price' => 399.00,
                'cost_price' => 230.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-GW6C-47',
                'weight' => 59,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/gw6c/800/800', 'alt' => 'Galaxy Watch6 Classic'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Display', 'value' => '1.47" Super AMOLED, Sapphire Crystal'],
                    ['group' => 'Performance', 'key' => 'Chipset', 'value' => 'Exynos W930'],
                    ['group' => 'Health', 'key' => 'Sensors', 'value' => 'BioActive, Heart Rate, Blood Pressure, ECG'],
                    ['group' => 'Features', 'key' => 'Bezel', 'value' => 'Rotating bezel'],
                ],
                'variants' => [
                    ['name' => 'Black / 47mm', 'sku' => 'GW6C-BK-47', 'price' => 349.00, 'compare_at_price' => 399.00, 'cost_price' => 230.00, 'options' => json_encode(['color' => 'Black', 'size' => '47mm']), 'is_active' => true, 'stock' => 35],
                    ['name' => 'Silver / 43mm', 'sku' => 'GW6C-SV-43', 'price' => 329.00, 'compare_at_price' => 379.00, 'cost_price' => 215.00, 'options' => json_encode(['color' => 'Silver', 'size' => '43mm']), 'is_active' => true, 'stock' => 20],
                ],
            ],

            // ─── CASES & COVERS ───
            [
                'name' => 'Apple iPhone 15 Pro Max Silicone Case with MagSafe',
                'slug' => 'apple-iphone-15-pro-max-silicone-case-magsafe',
                'short_description' => 'Official Apple silicone case with MagSafe magnets for wireless charging.',
                'description' => '<p>Designed by Apple to complement iPhone 15 Pro Max, this silicone case is soft to the touch, with a built-in MagSafe magnet array for effortless wireless charging and easy attachment of accessories.</p><p>The case protects your iPhone from scratches and drops while maintaining a slim profile. A soft microfiber lining on the inside adds extra protection.</p>',
                'category_id' => $categories['cases-covers'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 49.00,
                'cost_price' => 12.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-CASE-IP15PM',
                'weight' => 32,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/ipcase1/800/800', 'alt' => 'iPhone 15 Pro Max Silicone Case'],
                ],
                'variants' => [
                    ['name' => 'Storm Blue', 'sku' => 'CASE-IP15PM-SB', 'price' => 49.00, 'cost_price' => 12.00, 'options' => json_encode(['color' => 'Storm Blue']), 'is_active' => true, 'stock' => 80],
                    ['name' => 'Cypress', 'sku' => 'CASE-IP15PM-CY', 'price' => 49.00, 'cost_price' => 12.00, 'options' => json_encode(['color' => 'Cypress']), 'is_active' => true, 'stock' => 65],
                    ['name' => 'Clay', 'sku' => 'CASE-IP15PM-CL', 'price' => 49.00, 'cost_price' => 12.00, 'options' => json_encode(['color' => 'Clay']), 'is_active' => true, 'stock' => 70],
                    ['name' => 'Black', 'sku' => 'CASE-IP15PM-BK', 'price' => 49.00, 'cost_price' => 12.00, 'options' => json_encode(['color' => 'Black']), 'is_active' => true, 'stock' => 100],
                ],
            ],

            [
                'name' => 'Samsung Galaxy S24 Ultra Clear Case',
                'slug' => 'samsung-galaxy-s24-ultra-clear-case',
                'short_description' => 'Crystal clear case that showcases your phone\'s design while protecting it.',
                'description' => '<p>Show off your Galaxy S24 Ultra\'s premium titanium design with this official Samsung Clear Case. Made from lightweight, durable polycarbonate with a TPU bumper edge, it offers excellent grip and protection against everyday drops and scratches.</p>',
                'category_id' => $categories['cases-covers'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 29.99,
                'cost_price' => 6.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-CASE-S24U-CLR',
                'weight' => 25,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/s24case/800/800', 'alt' => 'Galaxy S24 Ultra Clear Case'],
                ],
                'variants' => [
                    ['name' => 'Clear', 'sku' => 'CASE-S24U-CLR', 'price' => 29.99, 'cost_price' => 6.00, 'options' => json_encode(['color' => 'Clear']), 'is_active' => true, 'stock' => 120],
                ],
            ],

            // ─── SCREEN PROTECTORS ───
            [
                'name' => 'Spigen GlasTR EZ Fit for iPhone 15 Pro Max (2-Pack)',
                'slug' => 'spigen-glastr-ez-fit-iphone-15-pro-max',
                'short_description' => 'Tempered glass screen protector with auto-alignment installation kit.',
                'description' => '<p>Protect your iPhone 15 Pro Max with Spigen\'s premium tempered glass protector. The EZ Fit auto-alignment tray ensures a perfect, bubble-free installation every time. 9H hardness glass resists scratches while maintaining touch sensitivity and oleophobic coating.</p>',
                'category_id' => $categories['screen-protectors'] ?? null,
                'brand_id' => null,
                'base_price' => 15.99,
                'cost_price' => 3.50,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SPG-GLT-IP15PM',
                'weight' => 45,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/spigen1/800/800', 'alt' => 'Spigen GlasTR Screen Protector'],
                ],
                'variants' => [
                    ['name' => '2-Pack', 'sku' => 'GLASTR-IP15PM-2', 'price' => 15.99, 'cost_price' => 3.50, 'options' => json_encode(['quantity' => '2-Pack']), 'is_active' => true, 'stock' => 200],
                ],
            ],

            // ─── CHARGERS & CABLES ───
            [
                'name' => 'Apple 20W USB-C Power Adapter',
                'slug' => 'apple-20w-usb-c-power-adapter',
                'short_description' => 'Fast-charge your iPhone or iPad with this compact 20W USB-C adapter.',
                'description' => '<p>The Apple 20W USB-C Power Adapter offers fast, efficient charging for your Apple devices. Pair it with a USB-C cable to take advantage of fast-charge capability on iPhone 8 or later — charging up to 50% in around 30 minutes.</p>',
                'category_id' => $categories['chargers-cables'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 19.00,
                'cost_price' => 6.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-20W-USBC',
                'weight' => 60,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/apl20w/800/800', 'alt' => 'Apple 20W USB-C Adapter'],
                ],
                'variants' => [
                    ['name' => 'White', 'sku' => 'APL-20W-WH', 'price' => 19.00, 'cost_price' => 6.00, 'options' => json_encode(['color' => 'White']), 'is_active' => true, 'stock' => 150],
                ],
            ],

            [
                'name' => 'Samsung 45W Super Fast Charger 2.0',
                'slug' => 'samsung-45w-super-fast-charger',
                'short_description' => 'Ultra-fast 45W charger for Galaxy S24, S23, and compatible devices.',
                'description' => '<p>Power up fast with Samsung\'s 45W Super Fast Charger 2.0. Using PPS technology, it delivers maximum charging speed to compatible Galaxy devices — going from 0 to 65% in just 30 minutes on compatible models.</p>',
                'category_id' => $categories['chargers-cables'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 39.99,
                'compare_at_price' => 49.99,
                'cost_price' => 14.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-45W-CHRG',
                'weight' => 85,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/sam45w/800/800', 'alt' => 'Samsung 45W Charger'],
                ],
                'variants' => [
                    ['name' => 'Black (with Cable)', 'sku' => 'SAM-45W-BK', 'price' => 39.99, 'compare_at_price' => 49.99, 'cost_price' => 14.00, 'options' => json_encode(['color' => 'Black', 'includes' => 'USB-C Cable']), 'is_active' => true, 'stock' => 90],
                ],
            ],

            // ─── HEADPHONES ───
            [
                'name' => 'Apple AirPods Pro (2nd Generation) with USB-C',
                'slug' => 'apple-airpods-pro-2-usb-c',
                'short_description' => 'Premium noise-cancelling earbuds with Adaptive Audio and USB-C charging.',
                'description' => '<p>AirPods Pro 2 deliver up to 2x more Active Noise Cancellation than the previous generation, with Adaptive Audio that dynamically adjusts sound to your surroundings. The H2 chip powers computational audio features like Personalized Spatial Audio.</p><p>Now with USB-C charging, dust and water resistance (IP54), and up to 6 hours of listening time. The MagSafe charging case provides an additional 30 hours of use.</p>',
                'category_id' => $categories['headphones'] ?? null,
                'brand_id' => $brands['apple'] ?? null,
                'base_price' => 249.00,
                'cost_price' => 150.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'APL-APP2-USBC',
                'weight' => 50,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/airpods1/800/800', 'alt' => 'AirPods Pro 2'],
                    ['url' => 'https://picsum.photos/seed/airpods2/800/800', 'alt' => 'AirPods Pro 2 in case'],
                ],
                'specifications' => [
                    ['group' => 'Audio', 'key' => 'Driver', 'value' => 'Custom Apple H2 high-excursion driver'],
                    ['group' => 'Audio', 'key' => 'ANC', 'value' => '2x more Active Noise Cancellation'],
                    ['group' => 'Audio', 'key' => 'Spatial Audio', 'value' => 'Personalized with head tracking'],
                    ['group' => 'Battery', 'key' => 'Earbuds', 'value' => '6 hours (ANC on)'],
                    ['group' => 'Battery', 'key' => 'With Case', 'value' => 'Up to 30 hours total'],
                    ['group' => 'Connectivity', 'key' => 'Bluetooth', 'value' => '5.3'],
                    ['group' => 'Features', 'key' => 'Water Resistance', 'value' => 'IP54'],
                ],
                'variants' => [
                    ['name' => 'White (USB-C)', 'sku' => 'APP2-WH-USBC', 'price' => 249.00, 'cost_price' => 150.00, 'options' => json_encode(['color' => 'White', 'charging' => 'USB-C']), 'is_active' => true, 'stock' => 55],
                ],
            ],

            [
                'name' => 'Sony WH-1000XM5 Wireless Headphones',
                'slug' => 'sony-wh-1000xm5',
                'short_description' => 'Industry-leading noise cancellation with exceptional sound quality.',
                'description' => '<p>The WH-1000XM5 sets the standard for wireless noise-cancelling headphones. Featuring two processors controlling 8 microphones, it delivers the most advanced noise cancellation ever from Sony. The new 30mm driver unit reproduces a full range of frequencies with crystal clarity.</p><p>Enjoy up to 30 hours of battery life, multipoint connection for two devices, and seamless voice assistant access. The lightweight, foldable design makes it perfect for travel.</p>',
                'category_id' => $categories['headphones'] ?? null,
                'brand_id' => $brands['sony'] ?? null,
                'base_price' => 329.00,
                'compare_at_price' => 399.00,
                'cost_price' => 200.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SNY-XM5-BK',
                'weight' => 250,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/xm5_1/800/800', 'alt' => 'Sony WH-1000XM5 Black'],
                    ['url' => 'https://picsum.photos/seed/xm5_2/800/800', 'alt' => 'Sony WH-1000XM5 folded'],
                ],
                'specifications' => [
                    ['group' => 'Audio', 'key' => 'Driver', 'value' => '30mm, carbon fiber composite'],
                    ['group' => 'Audio', 'key' => 'ANC', 'value' => '8-microphone system, dual processor'],
                    ['group' => 'Audio', 'key' => 'Codec', 'value' => 'LDAC, AAC, SBC'],
                    ['group' => 'Battery', 'key' => 'Battery Life', 'value' => '30 hours (ANC on)'],
                    ['group' => 'Battery', 'key' => 'Quick Charge', 'value' => '3 min charge = 3 hours playback'],
                    ['group' => 'Connectivity', 'key' => 'Bluetooth', 'value' => '5.2, Multipoint'],
                ],
                'variants' => [
                    ['name' => 'Black', 'sku' => 'XM5-BK', 'price' => 329.00, 'compare_at_price' => 399.00, 'cost_price' => 200.00, 'options' => json_encode(['color' => 'Black']), 'is_active' => true, 'stock' => 30],
                    ['name' => 'Silver', 'sku' => 'XM5-SV', 'price' => 329.00, 'compare_at_price' => 399.00, 'cost_price' => 200.00, 'options' => json_encode(['color' => 'Silver']), 'is_active' => true, 'stock' => 22],
                    ['name' => 'Midnight Blue', 'sku' => 'XM5-MB', 'price' => 329.00, 'compare_at_price' => 399.00, 'cost_price' => 200.00, 'options' => json_encode(['color' => 'Midnight Blue']), 'is_active' => true, 'stock' => 15],
                ],
            ],

            // ─── POWER BANKS ───
            [
                'name' => 'Xiaomi 20000mAh Power Bank 3',
                'slug' => 'xiaomi-20000mah-power-bank-3',
                'short_description' => 'High-capacity 20000mAh power bank with 50W fast charge and USB-C PD.',
                'description' => '<p>Keep all your devices charged with Xiaomi\'s 20000mAh Power Bank 3. Supporting 50W Max fast charge output and USB-C Power Delivery, it can fast-charge your laptop, phone, and tablet simultaneously through its three output ports.</p><p>The sleek aluminum alloy body features low-power charging mode for small accessories like earbuds and fitness bands.</p>',
                'category_id' => $categories['power-banks'] ?? null,
                'brand_id' => $brands['xiaomi'] ?? null,
                'base_price' => 45.99,
                'cost_price' => 22.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'XIA-PB20K',
                'weight' => 405,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/xipb1/800/800', 'alt' => 'Xiaomi 20000mAh Power Bank'],
                ],
                'specifications' => [
                    ['group' => 'Power', 'key' => 'Capacity', 'value' => '20000mAh / 74Wh'],
                    ['group' => 'Power', 'key' => 'Max Output', 'value' => '50W (USB-C PD)'],
                    ['group' => 'Connectivity', 'key' => 'Ports', 'value' => '1x USB-C in/out, 2x USB-A out'],
                    ['group' => 'Build', 'key' => 'Material', 'value' => 'Aluminum alloy'],
                ],
                'variants' => [
                    ['name' => 'Black', 'sku' => 'PB20K-BK', 'price' => 45.99, 'cost_price' => 22.00, 'options' => json_encode(['color' => 'Black']), 'is_active' => true, 'stock' => 75],
                    ['name' => 'White', 'sku' => 'PB20K-WH', 'price' => 45.99, 'cost_price' => 22.00, 'options' => json_encode(['color' => 'White']), 'is_active' => true, 'stock' => 60],
                ],
            ],

            // ─── EARBUDS ───
            [
                'name' => 'Samsung Galaxy Buds3 Pro',
                'slug' => 'samsung-galaxy-buds3-pro',
                'short_description' => 'Premium TWS earbuds with blade-style design, ANC, and 360 Audio.',
                'description' => '<p>Galaxy Buds3 Pro feature a modern blade-style design with an adaptive dual driver system and intelligent ANC. The 2-way speaker delivers rich, detailed sound across all frequencies.</p><p>With Galaxy AI-powered features, real-time translation, and up to 7 hours of playback (30 hours with case), they\'re the perfect upgrade for Samsung users. IP57 rated for dust and water resistance.</p>',
                'category_id' => $categories['earbuds'] ?? null,
                'brand_id' => $brands['samsung'] ?? null,
                'base_price' => 229.00,
                'compare_at_price' => 279.00,
                'cost_price' => 130.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SAM-GB3P',
                'weight' => 48,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/gb3p/800/800', 'alt' => 'Galaxy Buds3 Pro'],
                ],
                'specifications' => [
                    ['group' => 'Audio', 'key' => 'Driver', 'value' => '2-way speaker (planar + dynamic)'],
                    ['group' => 'Audio', 'key' => 'ANC', 'value' => 'Adaptive Active Noise Cancellation'],
                    ['group' => 'Battery', 'key' => 'Earbuds', 'value' => '7 hours (ANC off)'],
                    ['group' => 'Battery', 'key' => 'With Case', 'value' => '30 hours total'],
                    ['group' => 'Features', 'key' => 'Water Resistance', 'value' => 'IP57'],
                ],
                'variants' => [
                    ['name' => 'Silver', 'sku' => 'GB3P-SV', 'price' => 229.00, 'compare_at_price' => 279.00, 'cost_price' => 130.00, 'options' => json_encode(['color' => 'Silver']), 'is_active' => true, 'stock' => 40],
                    ['name' => 'White', 'sku' => 'GB3P-WH', 'price' => 229.00, 'compare_at_price' => 279.00, 'cost_price' => 130.00, 'options' => json_encode(['color' => 'White']), 'is_active' => true, 'stock' => 35],
                ],
            ],

            [
                'name' => 'Sony WF-1000XM5 Wireless Earbuds',
                'slug' => 'sony-wf-1000xm5',
                'short_description' => 'World\'s smallest and lightest premium noise-cancelling earbuds.',
                'description' => '<p>The WF-1000XM5 are Sony\'s most advanced truly wireless earbuds, combining industry-leading noise cancellation with exceptional LDAC Hi-Res Audio Wireless quality. The new Dynamic Driver X delivers crystal-clear bass and vocals.</p><p>Featuring IPX4 water resistance, up to 8 hours of battery life (24 hours with case), and a remarkably small, comfortable fit that stays secure all day.</p>',
                'category_id' => $categories['earbuds'] ?? null,
                'brand_id' => $brands['sony'] ?? null,
                'base_price' => 279.00,
                'compare_at_price' => 299.00,
                'cost_price' => 170.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SNY-XM5E',
                'weight' => 39,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/snyxm5e/800/800', 'alt' => 'Sony WF-1000XM5'],
                ],
                'specifications' => [
                    ['group' => 'Audio', 'key' => 'Driver', 'value' => 'Dynamic Driver X'],
                    ['group' => 'Audio', 'key' => 'ANC', 'value' => 'Industry-leading noise cancellation'],
                    ['group' => 'Audio', 'key' => 'Codecs', 'value' => 'LDAC, AAC, SBC, LC3'],
                    ['group' => 'Battery', 'key' => 'Earbuds', 'value' => '8 hours (ANC on)'],
                    ['group' => 'Battery', 'key' => 'With Case', 'value' => '24 hours total'],
                ],
                'variants' => [
                    ['name' => 'Black', 'sku' => 'XM5E-BK', 'price' => 279.00, 'compare_at_price' => 299.00, 'cost_price' => 170.00, 'options' => json_encode(['color' => 'Black']), 'is_active' => true, 'stock' => 28],
                    ['name' => 'Platinum Silver', 'sku' => 'XM5E-PS', 'price' => 279.00, 'compare_at_price' => 299.00, 'cost_price' => 170.00, 'options' => json_encode(['color' => 'Platinum Silver']), 'is_active' => true, 'stock' => 18],
                ],
            ],

            // ─── SPEAKERS ───
            [
                'name' => 'Sony SRS-XB100 Portable Bluetooth Speaker',
                'slug' => 'sony-srs-xb100',
                'short_description' => 'Ultra-portable waterproof speaker with 16 hours of battery life.',
                'description' => '<p>The SRS-XB100 packs big sound into a tiny, take-anywhere design. Sound Diffusion Processor creates a uniquely wide soundstage from a single speaker, while the passive radiator adds extra bass punch.</p><p>IP67 waterproof and dustproof, it handles splashes, spills, and even a dunk. The built-in strap makes it easy to clip to your bag. With 16 hours of battery life, it\'s your go-to party speaker.</p>',
                'category_id' => $categories['speakers'] ?? null,
                'brand_id' => $brands['sony'] ?? null,
                'base_price' => 49.99,
                'compare_at_price' => 59.99,
                'cost_price' => 25.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SNY-XB100',
                'weight' => 274,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/xb100/800/800', 'alt' => 'Sony SRS-XB100'],
                ],
                'specifications' => [
                    ['group' => 'Audio', 'key' => 'Speaker', 'value' => '46mm full-range + passive radiator'],
                    ['group' => 'Battery', 'key' => 'Battery Life', 'value' => '16 hours'],
                    ['group' => 'Features', 'key' => 'Water Resistance', 'value' => 'IP67'],
                    ['group' => 'Connectivity', 'key' => 'Bluetooth', 'value' => '5.3'],
                ],
                'variants' => [
                    ['name' => 'Black', 'sku' => 'XB100-BK', 'price' => 49.99, 'compare_at_price' => 59.99, 'cost_price' => 25.00, 'options' => json_encode(['color' => 'Black']), 'is_active' => true, 'stock' => 50],
                    ['name' => 'Light Blue', 'sku' => 'XB100-LB', 'price' => 49.99, 'compare_at_price' => 59.99, 'cost_price' => 25.00, 'options' => json_encode(['color' => 'Light Blue']), 'is_active' => true, 'stock' => 35],
                    ['name' => 'Orange', 'sku' => 'XB100-OR', 'price' => 49.99, 'compare_at_price' => 59.99, 'cost_price' => 25.00, 'options' => json_encode(['color' => 'Orange']), 'is_active' => true, 'stock' => 30],
                ],
            ],

            // ─── LAPTOPS ───
            [
                'name' => 'Huawei MateBook X Pro 2024',
                'slug' => 'huawei-matebook-x-pro-2024',
                'short_description' => 'Ultra-slim premium ultrabook with 14.2-inch OLED display and 13th Gen Intel Core.',
                'description' => '<p>The MateBook X Pro 2024 features a stunning 14.2-inch 3.1K OLED touchscreen display with 120Hz refresh rate and TÜV-certified eye protection. At just 13.5mm thin and 1.26kg, it\'s one of the lightest 14-inch laptops you can buy.</p><p>Powered by 13th Gen Intel Core Ultra processors and up to 32GB of LPDDR5X RAM, it delivers exceptional performance for work and creativity. The six-speaker sound system makes it perfect for entertainment too.</p>',
                'category_id' => $categories['laptops'] ?? null,
                'brand_id' => $brands['huawei'] ?? null,
                'base_price' => 1499.00,
                'cost_price' => 1050.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'HUA-MBXP-24',
                'weight' => 1260,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => true,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/mbxp1/800/800', 'alt' => 'MateBook X Pro 2024 open'],
                    ['url' => 'https://picsum.photos/seed/mbxp2/800/800', 'alt' => 'MateBook X Pro 2024 side view'],
                ],
                'specifications' => [
                    ['group' => 'Display', 'key' => 'Screen', 'value' => '14.2" 3.1K OLED, 120Hz, Touch'],
                    ['group' => 'Performance', 'key' => 'Processor', 'value' => 'Intel Core Ultra 9 185H'],
                    ['group' => 'Performance', 'key' => 'RAM', 'value' => '32 GB LPDDR5X'],
                    ['group' => 'Performance', 'key' => 'Storage', 'value' => '1 TB NVMe SSD'],
                    ['group' => 'Battery', 'key' => 'Battery', 'value' => '70Wh, up to 13 hours'],
                    ['group' => 'Build', 'key' => 'Weight', 'value' => '1.26 kg'],
                ],
                'variants' => [
                    ['name' => 'Morandi Blue / 16GB / 512GB', 'sku' => 'MBXP-MB-16-512', 'price' => 1299.00, 'cost_price' => 900.00, 'options' => json_encode(['color' => 'Morandi Blue', 'ram' => '16GB', 'storage' => '512GB']), 'is_active' => true, 'stock' => 15],
                    ['name' => 'Ink Blue / 32GB / 1TB', 'sku' => 'MBXP-IB-32-1TB', 'price' => 1499.00, 'cost_price' => 1050.00, 'options' => json_encode(['color' => 'Ink Blue', 'ram' => '32GB', 'storage' => '1TB']), 'is_active' => true, 'stock' => 10],
                ],
            ],

            // ─── OUT OF STOCK EXAMPLE ───
            [
                'name' => 'Sony WH-1000XM4 (Limited Edition Midnight Blue)',
                'slug' => 'sony-wh-1000xm4-limited-midnight-blue',
                'short_description' => 'Limited edition of the beloved XM4 in exclusive Midnight Blue finish.',
                'description' => '<p>The limited edition Midnight Blue WH-1000XM4. While succeeded by the XM5, the XM4 remains a favourite for its foldable design and amazing sound quality. This exclusive colour is no longer in production.</p>',
                'category_id' => $categories['headphones'] ?? null,
                'brand_id' => $brands['sony'] ?? null,
                'base_price' => 279.00,
                'compare_at_price' => 349.00,
                'cost_price' => 165.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'SNY-XM4-LTD-MB',
                'weight' => 254,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/xm4ltd/800/800', 'alt' => 'Sony XM4 Limited Midnight Blue'],
                ],
                'variants' => [
                    ['name' => 'Midnight Blue', 'sku' => 'XM4-LTD-MB', 'price' => 279.00, 'compare_at_price' => 349.00, 'cost_price' => 165.00, 'options' => json_encode(['color' => 'Midnight Blue']), 'is_active' => true, 'stock' => 0],
                ],
            ],

            // ─── LOW STOCK EXAMPLE ───
            [
                'name' => 'Xiaomi Redmi Buds 5 Pro',
                'slug' => 'xiaomi-redmi-buds-5-pro',
                'short_description' => 'Affordable premium earbuds with 52dB ANC and Hi-Res Audio.',
                'description' => '<p>Redmi Buds 5 Pro deliver flagship-level active noise cancellation up to 52dB at a fraction of the price. With LDAC support for Hi-Res wireless audio and a 10mm dynamic driver, the sound quality punches well above its weight class.</p><p>Features 38-hour total battery life, IP54 water resistance, and 3-mic ANC system.</p>',
                'category_id' => $categories['earbuds'] ?? null,
                'brand_id' => $brands['xiaomi'] ?? null,
                'base_price' => 59.99,
                'compare_at_price' => 79.99,
                'cost_price' => 28.00,
                'currency' => 'USD',
                'status' => 'active',
                'sku' => 'XIA-RB5P',
                'weight' => 42,
                'weight_unit' => 'g',
                'is_active' => true,
                'is_featured' => false,
                'requires_shipping' => true,
                'published_at' => now(),
                'images' => [
                    ['url' => 'https://picsum.photos/seed/rb5p/800/800', 'alt' => 'Redmi Buds 5 Pro'],
                ],
                'variants' => [
                    ['name' => 'Obsidian Black', 'sku' => 'RB5P-BK', 'price' => 59.99, 'compare_at_price' => 79.99, 'cost_price' => 28.00, 'options' => json_encode(['color' => 'Obsidian Black']), 'is_active' => true, 'stock' => 3],
                    ['name' => 'Moonlight White', 'sku' => 'RB5P-WH', 'price' => 59.99, 'compare_at_price' => 79.99, 'cost_price' => 28.00, 'options' => json_encode(['color' => 'Moonlight White']), 'is_active' => true, 'stock' => 2],
                ],
            ],
        ];
    }
}
