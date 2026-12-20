<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use UnexpectedValueException;

class CurrentConditions
{
    public function get(string $location = 'butuan'): ?array
    {
        $place = config('forecast.locations.'.$location);
        if (! $place) {
            throw new \InvalidArgumentException('Unknown weather location');
        }
        $key = $location.':current:v2';
        if (config('forecast.offline') || Cache::has($key.':pause')) {
            return null;
        }

        try {
            return Cache::remember($key, 300, function () use ($place) {
                $data = Http::acceptJson()->connectTimeout(6)->timeout(9)
                    ->withOptions(['verify' => config('forecast.ca_bundle')])
                    ->get('https://api.open-meteo.com/v1/forecast', [
                        'latitude' => $place['latitude'],
                        'longitude' => $place['longitude'],
                        'timezone' => 'Asia/Manila',
                        'current' => 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m',
                    ])->throw()->json('current');

                $time = $data['time'] ?? null;
                $temp = $data['temperature_2m'] ?? null;
                $humidity = $data['relative_humidity_2m'] ?? null;
                $precipitation = $data['precipitation'] ?? null;
                $wind = $data['wind_speed_10m'] ?? null;
                if (! is_string($time) || ! preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $time)
                    || ! is_numeric($temp) || $temp < -90 || $temp > 65
                    || ! is_numeric($humidity) || $humidity < 0 || $humidity > 100
                    || ! is_numeric($precipitation) || $precipitation < 0 || $precipitation > 500
                    || ! is_numeric($wind) || $wind < 0 || $wind > 500) {
                    throw new UnexpectedValueException('Invalid current conditions');
                }

                $observedAt = Carbon::createFromFormat('!Y-m-d\TH:i', $time, 'Asia/Manila');
                if (! $observedAt || $observedAt->format('Y-m-d\TH:i') !== $time
                    || abs($observedAt->diffInMinutes(now('Asia/Manila'))) > 60) {
                    throw new UnexpectedValueException('Current conditions are stale');
                }

                return [
                    'time' => $time,
                    'temp' => round((float) $temp, 1),
                    'humidity' => (int) round($humidity),
                    'precipitation' => round((float) $precipitation, 1),
                    'wind' => round((float) $wind, 1),
                ];
            });
        } catch (ConnectionException|RequestException|UnexpectedValueException $e) {
            Log::warning('Current conditions refresh failed', ['reason' => $e->getMessage()]);
            Cache::put($key.':pause', true, 60);

            return null;
        }
    }
}
