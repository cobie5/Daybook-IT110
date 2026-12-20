<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Forecast;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Page;
use Tests\TestCase;

class DaybookTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        config(['forecast.offline' => true, 'forecast.baseline' => false]);
        Http::preventStrayRequests();
        $this->seed();
    }

    public function test_accounts_and_guest_redirects(): void
    {
        $this->get('/journal')->assertRedirect('/login');
        $this->post('/journal')->assertRedirect('/login');
        $data = ['name' => 'River', 'email' => 'river@example.org', 'password' => 'test1234', 'password_confirmation' => 'test1234'];
        $this->post('/register', $data)->assertSessionHasNoErrors();
        $this->assertAuthenticated();
        $this->post('/logout');
        $this->assertGuest();
        $this->post('/login', ['email' => $data['email'], 'password' => 'wrong'])->assertSessionHasErrors('email');
        $this->post('/login', $data)->assertSessionHasNoErrors();
        $this->assertAuthenticated();
    }

    public function test_owner_crud_and_access_isolation(): void
    {
        [$a,$b] = User::factory(2)->create();
        $this->actingAs($a)->post('/journal', ['hour_key' => 'sample:06', 'note' => 'First', 'user_id' => $b->id])->assertRedirect('/journal');
        $e = $a->entries()->sole();
        $url = '/journal/'.$e->id;
        $this->get('/journal')->assertInertia(fn (Page $p) => $p->where('entries.data.0.note', 'First'));
        $this->actingAs($b)->get('/journal')->assertInertia(fn (Page $p) => $p->has('entries.data', 0));
        $this->patch($url, ['note' => 'Change'])->assertForbidden();
        $this->delete($url)->assertForbidden();
        $this->actingAs($a)->patch($url, ['note' => 'Second'])->assertSessionHasNoErrors();
        $this->assertSame('Second', $e->fresh()->note);
        $this->delete($url)->assertRedirect('/journal');
        $this->assertModelMissing($e);
    }

    public function test_validation_duplicate_and_pagination(): void
    {
        $this->actingAs(User::factory()->create());
        $this->post('/journal', ['note' => ' ', 'hour_key' => 'sample:06'])->assertSessionHasErrors('note');
        $this->post('/journal', ['note' => 'Test', 'hour_key' => 'fake'])->assertSessionHasErrors('hour_key');
        foreach (Forecast::sample() as $h) {
            $this->post('/journal', ['note' => 'Test', 'hour_key' => $h['key']])->assertSessionHasNoErrors();
        }
        $this->post('/journal', ['note' => 'Again', 'hour_key' => 'sample:06'])->assertSessionHasErrors('hour_key');
        $this->get('/journal')->assertInertia(fn (Page $p) => $p->has('entries.data', 6));
        $this->get('/journal?page=2')->assertInertia(fn (Page $p) => $p->has('entries.data', 3));
        Http::assertNothingSent();
    }

    private function payload(int $temp): array
    {
        return ['hourly' => ['time' => array_map(fn ($i) => sprintf('%sT%02d:00', now()->toDateString(), $i), range(0, 23)),
            'temperature_2m' => array_fill(0, 24, $temp), 'precipitation_probability' => array_fill(0, 24, 25)]];
    }

    public function test_selected_city_forecast_and_journal_snapshot(): void
    {
        config(['forecast.offline' => false, 'cache.default' => 'array']);
        Http::fake(fn ($request) => Http::response($this->payload($request['latitude'] == 14.60 ? 31 : 28)));
        $this->actingAs(User::factory()->create());
        $this->get('/?location=manila')->assertInertia(fn (Page $p) => $p
            ->where('location', 'manila')->where('day.hours.0.temp', 31)
            ->where('day.hours.0.city', 'Manila'));
        $key = 'manila:'.now('Asia/Manila')->toDateString().'T06:00';
        $this->post('/journal', ['hour_key' => $key, 'note' => 'A morning in Manila'])->assertSessionHasNoErrors();
        $this->get('/journal')->assertInertia(fn (Page $p) => $p
            ->where('entries.data.0.snapshot.city', 'Manila')
            ->where('entries.data.0.snapshot.temp', 31)
            ->where('entries.data.0.state', 'Forecast'));
        $this->get('/?location=butuan')->assertInertia(fn (Page $p) => $p->where('day.hours.0.temp', 28)->has('saved', 0));
        $this->get('/?location=unknown')->assertStatus(422);
    }

    public function test_cache_revision_rate_limit_and_archive(): void
    {
        $this->travelTo(now()->startOfDay()->addHours(7));
        config(['forecast.offline' => false]);
        Http::fakeSequence()->push($this->payload(28))->push($this->payload(29))->pushStatus(429)->pushStatus(503);
        $service = new Forecast;
        $h = $service->day()['hours'][0];
        $this->actingAs(User::factory()->create())->post('/journal', ['note' => 'Original', 'hour_key' => $h['key']]);
        Http::assertSentCount(1);
        $this->travel(31)->minutes();
        $this->get('/journal')->assertInertia(fn (Page $p) => $p->where('entries.data.0.state', 'Forecast revised')->where('entries.data.0.snapshot.temp', 28)->where('entries.data.0.current.temp', 29));
        $this->travel(31)->minutes();
        $this->assertSame('Earlier forecast', $service->day()['source']);
        $this->travel(1)->days();
        $this->get('/journal')->assertInertia(fn (Page $p) => $p->where('entries.data.0.state', 'Archived snapshot'));
    }

    public function test_invalid_json_and_unreachable_service(): void
    {
        config(['forecast.offline' => false]);
        Http::fake(['*' => Http::sequence()->push('bad')->pushFailedConnection()->pushFailedConnection()->pushFailedConnection()]);
        $this->get('/')->assertInertia(fn (Page $p) => $p->where('day.source', 'Demo data')->has('day.hours', 9));
        $this->travel(2)->minutes();
        $this->get('/')->assertInertia(fn (Page $p) => $p->where('day.source', 'Demo data'));
        Http::assertSentCount(4);
    }
}
