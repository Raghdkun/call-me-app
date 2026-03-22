<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;

class NatsService
{
    private ?object $connection = null;

    public function publish(string $subject, array $data): void
    {
        try {
            $fullSubject = $this->resolveSubject($subject);

            $connection = $this->getConnection();
            if ($connection) {
                $connection->publish($fullSubject, json_encode($data));
            }
        } catch (\Throwable $e) {
            Log::error('NATS publish failed', [
                'subject' => $subject,
                'error' => $e->getMessage(),
            ]);
        }
    }

    public function resolveSubject(string $key): string
    {
        return config("nats.subjects.{$key}", "callme.{$key}");
    }

    private function getConnection(): ?object
    {
        if ($this->connection) {
            return $this->connection;
        }

        try {
            $host = config('nats.host', 'nats');
            $port = config('nats.port', 4222);
            $user = config('nats.user');
            $password = config('nats.password');

            $connectionOptions = new \Basis\Nats\Configuration([
                'host' => $host,
                'port' => $port,
                'user' => $user,
                'pass' => $password,
            ]);

            $this->connection = new \Basis\Nats\Client($connectionOptions);
            return $this->connection;
        } catch (\Throwable $e) {
            Log::warning('NATS connection failed', [
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }
}
