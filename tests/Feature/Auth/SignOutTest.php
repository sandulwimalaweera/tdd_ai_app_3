<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;

pest()->use(LazilyRefreshDatabase::class);

test('sign-out revokes only the token used for the request', function (): void {
    $user = User::factory()->create();
    $currentToken = $user->createToken('current');
    $otherToken = $user->createToken('other device');

    $this->withToken($currentToken->plainTextToken)->postJson('/api/sign-out')->assertNoContent();

    $this->assertModelMissing($currentToken->accessToken);
    $this->assertModelExists($otherToken->accessToken);
    $this->app['auth']->forgetGuards();
    $this->getJson('/api/user')->assertUnauthorized();
});

test('sign-out without a bearer token returns 401', function (): void {
    $this->postJson('/api/sign-out')->assertUnauthorized();
});
