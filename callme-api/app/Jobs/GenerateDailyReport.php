<?php

namespace App\Jobs;

use App\Models\Order;
use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class GenerateDailyReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public ?string $date = null
    ) {
        $this->date = $date ?? now()->subDay()->toDateString();
    }

    public function handle(): void
    {
        $report = [
            'date' => $this->date,
            'generated_at' => now()->toIso8601String(),
            'orders' => [
                'total' => Order::whereDate('created_at', $this->date)->count(),
                'completed' => Order::whereDate('created_at', $this->date)->where('status', 'completed')->count(),
                'cancelled' => Order::whereDate('created_at', $this->date)->where('status', 'cancelled')->count(),
                'revenue' => Order::whereDate('created_at', $this->date)->where('payment_status', 'paid')->sum('total_amount'),
            ],
            'customers' => [
                'new' => Customer::whereDate('created_at', $this->date)->count(),
            ],
        ];

        $path = "reports/daily/{$this->date}.json";
        Storage::put($path, json_encode($report, JSON_PRETTY_PRINT));

        Log::info('Daily report generated', ['date' => $this->date, 'path' => $path]);
    }
}
