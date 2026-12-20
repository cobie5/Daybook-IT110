<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use UnexpectedValueException;

class Forecast
{
    private const HOURS = [6, 8, 10, 12, 14, 16, 18, 20, 22];

    public static function sample(): array
    {
        return array_map(fn ($h, $t, $p) => ['key' => sprintf('sample:%02d', $h), 'hour' => $h, 'temp' => $t, 'rain' => $p],
            self::HOURS, [24, 26, 29, 32, 33, 30, 28, 27, 25], [15, 10, 20, 30, 55, 75, 45, 30, 20]);
    }

    public static function locationForKey(string $key): string
    {
        $parts = explode(':', $key);
        $location = $parts[0] === 'sample' ? (count($parts) > 2 ? $parts[1] : 'butuan') : $parts[0];

        return array_key_exists($location, config('forecast.locations')) ? $location : 'butuan';
    }

    public function day(string $location = 'butuan'): array
    {
        $place = config('forecast.locations.'.$location);
        if (! $place) {
            throw new \InvalidArgumentException('Unknown forecast location');
        }
        $date = now('Asia/Manila')->toDateString();
        $key = "$location:v1:$date";
        if (! config('forecast.offline')) {
            $fetch = function () use ($date, $key, $location, $place) {
                $data = Http::acceptJson()->connectTimeout(6)->timeout(9)
                    ->withOptions(['verify' => config('forecast.ca_bundle')])
                    ->get('https://api.open-meteo.com/v1/forecast', [
                        'latitude' => $place['latitude'], 'longitude' => $place['longitude'], 'timezone' => 'Asia/Manila',
                        'forecast_days' => 1, 'hourly' => 'temperature_2m,precipitation_probability',
                    ])->throw()->json('hourly');
                $hours = [];
                foreach (self::HOURS as $h) {
                    $time = sprintf('%sT%02d:00', $date, $h);
                    $t = $data['temperature_2m'][$h] ?? null;
                    $p = $data['precipitation_probability'][$h] ?? null;
                    if (($data['time'][$h] ?? null) !== $time || ! is_numeric($t) || ! is_numeric($p) || $p < 0 || $p > 100 || $t < -90 || $t > 65) {
                        throw new UnexpectedValueException('Incomplete hourly forecast');
                    }
                    $hours[] = ['key' => $location.':'.$time, 'hour' => $h, 'temp' => round($t, 1), 'rain' => (int) $p,
                        ...($location !== 'butuan' ? ['city' => $place['name']] : [])];
                }
                $day = ['hours' => $hours, 'date' => $date, 'source' => 'Forecast', 'asOf' => now()->format('H:i')];
                Cache::put($key.':backup', $day, 86400);

                return $day;
            };
            if (! Cache::has($key.':pause')) {
                try {
                    return config('forecast.baseline') ? $fetch() : Cache::remember($key, 1800, $fetch);
                } catch (ConnectionException|RequestException|UnexpectedValueException $e) {
                    Log::warning('Forecast refresh failed', ['reason' => $e->getMessage()]);
                    Cache::put($key.':pause', true, 60);
                }
            }
            if ($backup = Cache::get($key.':backup')) {
                return [...$backup, 'source' => 'Earlier forecast'];
            }
        }
        $seed = DB::table('samples')->where('city', 'butuan')->value('hours');

        $hours = $seed ? json_decode($seed, true) : self::sample();
        if ($location !== 'butuan') {
            $hours = array_map(fn ($hour) => [...$hour, 'key' => sprintf('sample:%s:%02d', $location, $hour['hour']), 'city' => $place['name']], $hours);
        }

        return ['hours' => $hours, 'source' => 'Demo data', 'date' => null, 'asOf' => null];
    }
}
