<?php

namespace App\Http\Controllers;

use App\Services\Forecast;
use App\Services\CurrentConditions;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoryController extends Controller
{
    public function __invoke(Request $request, Forecast $forecast, CurrentConditions $currentConditions)
    {
        $location = $request->query('location', 'butuan');
        abort_unless(is_string($location) && array_key_exists($location, config('forecast.locations')), 422);
        $day = $forecast->day($location);
        $current = fn () => $currentConditions->get($location);
        $locations = collect(config('forecast.locations'))->map(fn ($place, $id) => ['id' => $id, 'name' => $place['name']])->values();
        $saved = $request->user()?->entries()->whereIn('hour_key', array_column($day['hours'], 'key'))->pluck('hour_key') ?? [];

        return Inertia::render('Story', compact('day', 'saved', 'current', 'location', 'locations'));
    }
}
