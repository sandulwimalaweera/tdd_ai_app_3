<?php

use App\Http\Controllers\RegisterController;
use App\Http\Controllers\SignInController;
use App\Http\Controllers\SignOutController;
use App\Http\Controllers\TaskController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/sign-in', SignInController::class)->middleware('throttle:sign-in')->name('auth.sign-in');
Route::post('/register', RegisterController::class)->middleware('throttle:5,1,register')->name('auth.register');
Route::post('/sign-out', SignOutController::class)->middleware('auth:sanctum')->name('auth.sign-out');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::apiResource('tasks', TaskController::class)->whereUuid('task')->middleware('auth:sanctum');
