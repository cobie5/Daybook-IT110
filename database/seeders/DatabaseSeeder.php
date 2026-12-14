<?php

namespace Database\Seeders;

use App\Services\Forecast;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('samples')->updateOrInsert(['city' => 'butuan'], ['hours' => json_encode(Forecast::sample())]);
    }
}
