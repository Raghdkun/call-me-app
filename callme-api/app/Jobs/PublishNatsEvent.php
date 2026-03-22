<?php

namespace App\Jobs;

use App\Services\NatsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class PublishNatsEvent implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;
    public int $backoff = 5;

    public function __construct(
        public string $subject,
        public array $data
    ) {}

    public function handle(NatsService $natsService): void
    {
        $natsService->publish($this->subject, $this->data);
    }
}
