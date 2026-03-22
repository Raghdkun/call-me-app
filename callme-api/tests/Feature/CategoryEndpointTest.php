<?php

use App\Models\Category;

it('lists categories', function () {
    Category::factory()->count(3)->create();

    $response = $this->getJson('/api/v1/categories');

    $response->assertStatus(200)
        ->assertJsonStructure(['success', 'data']);
});

it('shows a category by slug', function () {
    $category = Category::factory()->create(['slug' => 'electronics']);

    $response = $this->getJson('/api/v1/categories/electronics');

    $response->assertStatus(200)
        ->assertJsonPath('data.slug', 'electronics');
});

it('returns category tree when requested', function () {
    $parent = Category::factory()->create();
    Category::factory()->count(2)->create(['parent_id' => $parent->id]);

    $response = $this->getJson('/api/v1/categories?tree=true');

    $response->assertStatus(200);
});
