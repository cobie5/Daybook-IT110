<?php

namespace App\Http\Controllers;

use App\Services\Forecast;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StoryController extends Controller
{
    public function __invoke(Request $request, Forecast $forecast)
    {
        $day = $forecast->day();
        $saved = $request->user()?->entries()->whereIn('hour_key', array_column($day['hours'], 'key'))->pluck('hour_key') ?? [];

        return Inertia::render('Story', compact('day', 'saved'));
    }
}
