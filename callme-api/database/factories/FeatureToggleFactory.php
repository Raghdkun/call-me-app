<?php

namespace Database\Factories;

use App\Models\FeatureToggle;
use Illuminate\Database\Eloquent\Factories\Factory;

class FeatureToggleFactory extends Factory
{
    protected $model = FeatureToggle::class;

    public function definition(): array
    {
        return [
            'key' => fake()->unique()->slug(2),
            'name' => fake()->words(3, true),
            'is_enabled' => true,
            'config' => [],
            'target_apps' => ['web', 'mobile'],
            'description' => fake()->sentence(),
        ];
    }

    public function disabled(): static
    {
        return $this->state(fn () => ['is_enabled' => false]);
    }
}
