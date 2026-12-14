<?php
namespace Database\Seeders;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Services\Forecast;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('samples')->updateOrInsert(['city'=>'butuan'],['hours'=>json_encode(Forecast::sample())]);
    }
}
