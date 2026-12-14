<?php

namespace Tests\Unit;

use App\Services\Forecast;
use PHPUnit\Framework\TestCase;

class SampleTest extends TestCase
{
    public function test_demo_hours_are_ordered_unique_and_distinct_from_forecasts(): void
    {
        $hours = Forecast::sample();
        $this->assertSame(range(6, 22, 2), array_column($hours, 'hour'));
        $this->assertCount(9, array_unique(array_column($hours, 'key')));
        foreach ($hours as $hour) {
            $this->assertStringStartsWith('sample:', $hour['key']);
        }
    }
}
