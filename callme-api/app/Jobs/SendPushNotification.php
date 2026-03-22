<?php

namespace App\Jobs;

use App\Models\DeviceToken;
use App\Models\Notification;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Kreait\Firebase\Contract\Messaging;
use Kreait\Firebase\Messaging\CloudMessage;

class SendPushNotification implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $backoff = 10;

    public function __construct(
        public Notification $notification
    ) {}

    public function handle(Messaging $messaging): void
    {
        $tokens = DeviceToken::where('user_id', $this->notification->user_id)
            ->where('is_active', true)
            ->pluck('token')
            ->toArray();

        if (empty($tokens)) {
            return;
        }

        $message = CloudMessage::new()
            ->withNotification([
                'title' => $this->notification->title,
                'body' => $this->notification->body,
            ])
            ->withData([
                'type' => $this->notification->type,
                'data' => json_encode($this->notification->data ?? []),
            ]);

        try {
            $report = $messaging->sendMulticast($message, $tokens);

            // Deactivate failed tokens
            foreach ($report->invalidTokens() as $token) {
                DeviceToken::where('token', $token)->update(['is_active' => false]);
            }

            Log::info('Push notification sent', [
                'user_id' => $this->notification->user_id,
                'success' => $report->successes()->count(),
                'failures' => $report->failures()->count(),
            ]);
        } catch (\Throwable $e) {
            Log::error('Push notification failed', [
                'user_id' => $this->notification->user_id,
                'error' => $e->getMessage(),
            ]);
        }
    }
}
