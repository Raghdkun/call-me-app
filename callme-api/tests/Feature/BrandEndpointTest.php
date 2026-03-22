<?php

use App\Models\Brand;

it('lists brands', function () {
    Brand::factory()->count(3)->create();

    $response = $this->getJson('/api/v1/brands');

    $response->assertStatus(200)
        ->assertJsonStructure(['success', 'data']);
});

it('shows a brand by slug', function () {
    $brand = Brand::factory()->create(['slug' => 'apple']);

    $response = $this->getJson('/api/v1/brands/apple');

    $response->assertStatus(200)
        ->assertJsonPath('data.slug', 'apple');
});
