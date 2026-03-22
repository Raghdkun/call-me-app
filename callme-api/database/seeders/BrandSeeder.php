<?php

namespace Database\Seeders;

use App\Models\Brand;
use Illuminate\Database\Seeder;

class BrandSeeder extends Seeder
{
    public function run(): void
    {
        $brands = [
            ['name' => 'Apple', 'slug' => 'apple', 'description' => 'Apple Inc. - Computers, smartphones, and consumer electronics', 'is_active' => true, 'sort_order' => 1],
            ['name' => 'Samsung', 'slug' => 'samsung', 'description' => 'Samsung Electronics - Mobile, TV, and home appliances', 'is_active' => true, 'sort_order' => 2],
            ['name' => 'Xiaomi', 'slug' => 'xiaomi', 'description' => 'Xiaomi Corporation - Smartphones and smart home products', 'is_active' => true, 'sort_order' => 3],
            ['name' => 'Huawei', 'slug' => 'huawei', 'description' => 'Huawei Technologies - Telecommunications and smartphones', 'is_active' => true, 'sort_order' => 4],
            ['name' => 'Sony', 'slug' => 'sony', 'description' => 'Sony Corporation - Electronics, gaming, and entertainment', 'is_active' => true, 'sort_order' => 5],
        ];

        foreach ($brands as $brand) {
            Brand::updateOrCreate(
                ['slug' => $brand['slug']],
                $brand
            );
        }
    }
}
