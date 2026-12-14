<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\EntryController;
use App\Http\Controllers\StoryController;
use Illuminate\Support\Facades\Route;

Route::get('/', StoryController::class)->name('home');
Route::middleware('guest')->group(function () {
    Route::inertia('/login', 'Account', ['register' => false])->name('login');
    Route::inertia('/register', 'Account', ['register' => true])->name('register');
    Route::post('/register', [AccountController::class, 'store'])->middleware('throttle:6,1')->name('signup');
    Route::post('/login', [AccountController::class, 'store'])->middleware('throttle:8,1');
});
Route::middleware('auth')->group(function () {
    Route::post('/logout', [AccountController::class, 'destroy']);
    Route::resource('journal', EntryController::class)->parameters(['journal' => 'entry'])->only(['index', 'store', 'update', 'destroy']);
});
