<?php

use Illuminate\Support\Facades\Schedule;

/*
|--------------------------------------------------------------------------
| Console Routes
|--------------------------------------------------------------------------
*/

// Generate daily sales report at midnight
Schedule::command('report:daily')->dailyAt('00:15')->withoutOverlapping();

// Record exchange rate snapshots every hour
Schedule::command('currency:snapshot')->hourly()->withoutOverlapping();

// Check low stock inventory daily at 8am
Schedule::command('inventory:check-low-stock')->dailyAt('08:00')->withoutOverlapping();
