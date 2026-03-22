<?php

namespace App\Console\Commands;

use App\Jobs\GenerateDailyReport;
use Illuminate\Console\Command;

class GenerateDailyReportCommand extends Command
{
    protected $signature = 'report:daily {--date= : The date to generate report for (Y-m-d)}';
    protected $description = 'Generate daily sales report for the previous day';

    public function handle(): int
    {
        $date = $this->option('date')
            ? \Carbon\Carbon::parse($this->option('date'))
            : now()->subDay();

        $this->info("Generating report for {$date->toDateString()}...");

        GenerateDailyReport::dispatch($date);

        $this->info('Report generation job dispatched.');

        return self::SUCCESS;
    }
}
