<?php

it('returns health status', function () {
    $response = $this->getJson('/api/v1/health');

    // Redis may not be available in test env, so accept 200 or 503
    $response->assertJsonStructure([
        'status',
        'version',
        'timestamp',
        'checks' => [
            'database',
            'redis',
        ],
    ]);

    expect(in_array($response->status(), [200, 503]))->toBeTrue();
});
