<?php

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;

pest()->use(LazilyRefreshDatabase::class);

test('registration creates an account and authenticates its token', function (): void {
    $response = $this->postJson('/api/register', ['name' => 'New User', 'email' => 'new@example.com', 'password' => 'my-password', 'password_confirmation' => 'my-password'])->assertCreated();
    $user = User::whereEmail('new@example.com')->firstOrFail();
    expect(Hash::check('my-password', $user->password))->toBeTrue();
    $this->withToken($response->json('data.access_token'))->getJson('/api/user')->assertOk()->assertJsonPath('id', $user->id);
});

test('registration rejects duplicate email and invalid credentials', function (): void {
    $user = User::factory()->create();
    $this->postJson('/api/register', ['email' => $user->email, 'password' => 'short'])->assertUnprocessable()->assertJsonValidationErrors(['email', 'name', 'password']);
    $this->assertDatabaseCount('users', 1);
    $this->assertDatabaseCount('personal_access_tokens', 0);
});
