<?php

namespace App\Providers;

use App\Models\Task;
use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        Route::bind('task', function (string $id): Task {
            $user = request()->user();

            abort_unless($user instanceof User, 404);

            return $user->tasks()->findOrFail($id);
        });

        RateLimiter::for('sign-in', function (Request $request): Limit {
            $email = $request->input('email');
            $normalizedEmail = is_string($email) ? Str::lower(trim($email)) : '';

            return Limit::perMinute(5)->by(hash('sha256', $normalizedEmail.'|'.$request->ip()));
        });
    }
}
