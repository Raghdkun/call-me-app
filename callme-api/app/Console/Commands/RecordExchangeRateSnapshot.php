<?php

namespace App\Console\Commands;

use App\Services\CurrencyService;
use Illuminate\Console\Command;

class RecordExchangeRateSnapshot extends Command
{
    protected $signature = 'currency:snapshot';
    protected $description = 'Record exchange rate snapshot for history tracking';

    public function handle(CurrencyService $currencyService): int
    {
        $this->info('Recording exchange rate snapshot...');

        $count = $currencyService->recordRateSnapshot();

        $this->info("Recorded {$count} exchange rate entries.");

        return self::SUCCESS;
    }
}
