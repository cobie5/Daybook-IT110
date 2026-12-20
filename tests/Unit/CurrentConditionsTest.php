<?php

namespace Tests\Unit;

use App\Services\CurrentConditions;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CurrentConditionsTest extends TestCase
{
    public function test_selected_cities_use_distinct_coordinates_and_caches(): void
    {
        config(['cache.default' => 'array', 'forecast.offline' => false]);
        Http::fake(fn ($request) => Http::response(['current' => [
            'time' => now('Asia/Manila')->format('Y-m-d\TH:i'),
            'temperature_2m' => $request['latitude'] == 14.60 ? 31 : 28,
            'relative_humidity_2m' => 75, 'precipitation' => 0, 'wind_speed_10m' => 8,
        ]]));
        $service = new CurrentConditions;
        $this->assertSame(28.0, $service->get('butuan')['temp']);
        $this->assertSame(31.0, $service->get('manila')['temp']);
        $this->assertSame(28.0, $service->get('butuan')['temp']);
        Http::assertSentCount(2);
        Http::assertSent(fn ($request) => $request['latitude'] == 14.60 && $request['longitude'] == 120.98);
    }

    public function test_valid_model_conditions_are_cached_and_stale_data_is_rejected(): void
    {
        config(['cache.default' => 'array', 'forecast.offline' => false]);
        $this->travelTo(now('Asia/Manila')->startOfHour());
        Http::fakeSequence()
            ->push(['current' => [
                'time' => now('Asia/Manila')->format('Y-m-d\TH:i'),
                'temperature_2m' => 29.4,
                'relative_humidity_2m' => 78,
                'precipitation' => 0.2,
                'wind_speed_10m' => 9.5,
            ]])
            ->push(['current' => [
                'time' => now('Asia/Manila')->subHours(2)->format('Y-m-d\TH:i'),
                'temperature_2m' => 29,
                'relative_humidity_2m' => 78,
                'precipitation' => 0,
                'wind_speed_10m' => 9,
            ]]);

        $service = new CurrentConditions;
        $this->assertSame(29.4, $service->get()['temp']);
        $this->assertSame(29.4, $service->get()['temp']);
        Http::assertSentCount(1);

        $this->travel(6)->minutes();
        $this->assertNull($service->get());
        Http::assertSentCount(2);
    }
}
