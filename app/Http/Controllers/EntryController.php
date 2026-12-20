<?php

namespace App\Http\Controllers;

use App\Http\Requests\EntryRequest;
use App\Models\Entry;
use App\Services\Forecast;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class EntryController extends Controller
{
    public function index(Request $request, Forecast $forecast)
    {
        $entries = $request->user()->entries()->latest('id')->simplePaginate(6);
        $days = [];
        $entries->through(function (Entry $entry) use (&$days, $forecast) {
            $location = Forecast::locationForKey($entry->hour_key);
            $day = $days[$location] ??= $forecast->day($location);
            $current = collect($day['hours'])->keyBy('key');
            $hour = $current->get($entry->hour_key);
            $state = match (true) {
                ! $hour => 'Archived snapshot',
                $hour != $entry->snapshot => 'Forecast revised',
                default => $day['source'],
            };

            return [...$entry->only('id', 'snapshot', 'note'), 'state' => $state, 'current' => $hour];
        });

        return Inertia::render('Journal', compact('entries'));
    }

    public function store(EntryRequest $request, Forecast $forecast)
    {
        $location = Forecast::locationForKey($request->validated('hour_key'));
        $hour = collect($forecast->day($location)['hours'])->firstWhere('key', '===', $request->validated('hour_key'));
        if (! $hour) {
            throw ValidationException::withMessages(['hour_key' => 'This hour is unavailable. Refresh the story and select another hour.']);
        }
        $entry = $request->user()->entries()->firstOrCreate(['hour_key' => $hour['key']], ['snapshot' => $hour, 'note' => $request->validated('note')]);
        if (! $entry->wasRecentlyCreated) {
            throw ValidationException::withMessages(['hour_key' => 'Already saved. Edit this hour in your journal.']);
        }

        return redirect('/journal')->with('notice', 'Hour saved to your journal.');
    }

    public function update(EntryRequest $request, Entry $entry)
    {
        $entry->update(['note' => $request->validated('note')]);

        return back()->with('notice', 'Note updated.');
    }

    public function destroy(Request $request, Entry $entry)
    {
        Gate::authorize('delete', $entry);
        $entry->delete();

        return redirect('/journal')->with('notice','Entry deleted.');
    }
}
