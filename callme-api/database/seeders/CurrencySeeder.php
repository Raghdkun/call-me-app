<?php

namespace Database\Seeders;

use App\Models\Currency;
use App\Models\ExchangeRate;
use Illuminate\Database\Seeder;

class CurrencySeeder extends Seeder
{
    public function run(): void
    {
        $currencies = [
            ['code' => 'USD', 'name' => 'US Dollar', 'name_ar' => 'دولار أمريكي', 'symbol' => '$', 'symbol_native' => '$', 'decimal_digits' => 2, 'is_base' => true, 'is_active' => true, 'position' => 'before', 'space_between' => false, 'sort_order' => 1],
            ['code' => 'SYR', 'name' => 'Syrian Pound', 'name_ar' => 'ليرة سورية', 'symbol' => 'S£', 'symbol_native' => 'ل.س', 'decimal_digits' => 0, 'is_base' => false, 'is_active' => true, 'position' => 'after', 'space_between' => true, 'sort_order' => 2],
            ['code' => 'EUR', 'name' => 'Euro', 'name_ar' => 'يورو', 'symbol' => '€', 'symbol_native' => '€', 'decimal_digits' => 2, 'is_base' => false, 'is_active' => true, 'position' => 'before', 'space_between' => false, 'sort_order' => 3],
            ['code' => 'SAR', 'name' => 'Saudi Riyal', 'name_ar' => 'ريال سعودي', 'symbol' => 'SR', 'symbol_native' => 'ر.س', 'decimal_digits' => 2, 'is_base' => false, 'is_active' => true, 'position' => 'after', 'space_between' => true, 'sort_order' => 4],
            ['code' => 'AED', 'name' => 'UAE Dirham', 'name_ar' => 'درهم إماراتي', 'symbol' => 'AED', 'symbol_native' => 'د.إ', 'decimal_digits' => 2, 'is_base' => false, 'is_active' => true, 'position' => 'after', 'space_between' => true, 'sort_order' => 5],
            ['code' => 'TRY', 'name' => 'Turkish Lira', 'name_ar' => 'ليرة تركية', 'symbol' => '₺', 'symbol_native' => '₺', 'decimal_digits' => 2, 'is_base' => false, 'is_active' => true, 'position' => 'before', 'space_between' => false, 'sort_order' => 6],
        ];

        foreach ($currencies as $currency) {
            Currency::updateOrCreate(
                ['code' => $currency['code']],
                $currency
            );
        }

        $usd = Currency::where('code', 'USD')->first();

        $rates = [
            ['target' => 'SYR', 'rate' => 14500.0, 'buy_rate' => 14400.0, 'sell_rate' => 14600.0, 'source' => 'manual', 'source_name' => 'Open Market Rate', 'priority' => 10],
            ['target' => 'SYR', 'rate' => 13000.0, 'buy_rate' => null, 'sell_rate' => null, 'source' => 'central_bank', 'source_name' => 'Central Bank of Syria', 'priority' => 5],
            ['target' => 'EUR', 'rate' => 0.92, 'buy_rate' => null, 'sell_rate' => null, 'source' => 'api', 'source_name' => 'Market Rate', 'priority' => 10],
            ['target' => 'SAR', 'rate' => 3.75, 'buy_rate' => null, 'sell_rate' => null, 'source' => 'api', 'source_name' => 'Market Rate', 'priority' => 10],
            ['target' => 'AED', 'rate' => 3.6725, 'buy_rate' => null, 'sell_rate' => null, 'source' => 'api', 'source_name' => 'Market Rate', 'priority' => 10],
            ['target' => 'TRY', 'rate' => 38.5, 'buy_rate' => null, 'sell_rate' => null, 'source' => 'api', 'source_name' => 'Market Rate', 'priority' => 10],
        ];

        foreach ($rates as $rateData) {
            $target = Currency::where('code', $rateData['target'])->first();

            ExchangeRate::updateOrCreate(
                [
                    'base_currency_id' => $usd->id,
                    'target_currency_id' => $target->id,
                    'source' => $rateData['source'],
                ],
                [
                    'rate' => $rateData['rate'],
                    'buy_rate' => $rateData['buy_rate'],
                    'sell_rate' => $rateData['sell_rate'],
                    'source_name' => $rateData['source_name'],
                    'priority' => $rateData['priority'],
                    'is_active' => true,
                ]
            );
        }
    }
}
