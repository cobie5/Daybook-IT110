<?php

return [
    'ca_bundle' => env('WEATHER_CA_BUNDLE', resource_path('certs/cacert.pem')),
    'locations' => [
        'butuan' => ['name' => 'Butuan City', 'latitude' => 8.95, 'longitude' => 125.54],
        'manila' => ['name' => 'Manila', 'latitude' => 14.60, 'longitude' => 120.98],
        'cebu' => ['name' => 'Cebu City', 'latitude' => 10.32, 'longitude' => 123.89],
        'davao' => ['name' => 'Davao City', 'latitude' => 7.07, 'longitude' => 125.61],
        'surigao' => ['name' => 'Surigao City', 'latitude' => 9.79, 'longitude' => 125.50],
    ],
    'offline' => env('FORECAST_OFFLINE', false),
    'baseline' => env('FORECAST_BASELINE', false),
];
