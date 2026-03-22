<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Electronics',
                'slug' => 'electronics',
                'description' => 'Electronic devices and gadgets',
                'is_active' => true,
                'sort_order' => 1,
                'children' => [
                    ['name' => 'Smartphones', 'slug' => 'smartphones', 'description' => 'Mobile phones and smartphones', 'sort_order' => 1, 'children' => [
                        ['name' => 'Android Phones', 'slug' => 'android-phones', 'description' => 'Android smartphones', 'sort_order' => 1],
                        ['name' => 'iPhones', 'slug' => 'iphones', 'description' => 'Apple iPhones', 'sort_order' => 2],
                    ]],
                    ['name' => 'Tablets', 'slug' => 'tablets', 'description' => 'Tablets and iPads', 'sort_order' => 2],
                    ['name' => 'Laptops', 'slug' => 'laptops', 'description' => 'Laptop computers', 'sort_order' => 3],
                    ['name' => 'Wearables', 'slug' => 'wearables', 'description' => 'Smart watches and fitness trackers', 'sort_order' => 4],
                ],
            ],
            [
                'name' => 'Accessories',
                'slug' => 'accessories',
                'description' => 'Phone and tech accessories',
                'is_active' => true,
                'sort_order' => 2,
                'children' => [
                    ['name' => 'Cases & Covers', 'slug' => 'cases-covers', 'description' => 'Phone cases and covers', 'sort_order' => 1],
                    ['name' => 'Screen Protectors', 'slug' => 'screen-protectors', 'description' => 'Screen protectors and films', 'sort_order' => 2],
                    ['name' => 'Chargers & Cables', 'slug' => 'chargers-cables', 'description' => 'Chargers and cables', 'sort_order' => 3],
                    ['name' => 'Headphones', 'slug' => 'headphones', 'description' => 'Headphones and earbuds', 'sort_order' => 4],
                    ['name' => 'Power Banks', 'slug' => 'power-banks', 'description' => 'Portable power banks', 'sort_order' => 5],
                ],
            ],
            [
                'name' => 'Audio',
                'slug' => 'audio',
                'description' => 'Audio equipment',
                'is_active' => true,
                'sort_order' => 3,
                'children' => [
                    ['name' => 'Speakers', 'slug' => 'speakers', 'description' => 'Bluetooth and wired speakers', 'sort_order' => 1],
                    ['name' => 'Earbuds', 'slug' => 'earbuds', 'description' => 'Wireless earbuds', 'sort_order' => 2],
                ],
            ],
        ];

        foreach ($categories as $data) {
            $this->createCategory($data);
        }
    }

    private function createCategory(array $data, ?string $parentId = null): void
    {
        $children = $data['children'] ?? [];
        unset($data['children']);

        $data['parent_id'] = $parentId;
        $data['is_active'] = $data['is_active'] ?? true;

        $category = Category::updateOrCreate(
            ['slug' => $data['slug']],
            $data
        );

        foreach ($children as $child) {
            $this->createCategory($child, $category->id);
        }
    }
}
