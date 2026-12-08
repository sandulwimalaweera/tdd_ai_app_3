<?php

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Sanctum\Sanctum;

pest()->use(LazilyRefreshDatabase::class);

test('filters the authenticated user’s tasks before paginating', function (string $status, string $otherStatus): void {
    $user = User::factory()->create();
    Sanctum::actingAs($user);

    $ownedTasks = Task::factory()->for($user);
    $olderMatch = $ownedTasks->create(['status' => $status, 'created_at' => '2026-10-01 10:00:00']);
    $newerMatch = $ownedTasks->create(['status' => $status, 'created_at' => '2026-10-02 10:00:00']);
    $ownedTasks->create(['status' => $otherStatus, 'created_at' => '2026-10-03 10:00:00']);
    Task::factory()->create(['status' => $status, 'created_at' => '2026-10-04 10:00:00']);

    $firstPage = $this->getJson("/api/tasks?status={$status}&per_page=1");

    $firstPage->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $newerMatch->id)
        ->assertJsonPath('meta.total', 2)
        ->assertJsonPath('meta.last_page', 2);

    $this->getJson($firstPage->json('links.next'))
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $olderMatch->id)
        ->assertJsonPath('meta.current_page', 2)
        ->assertJsonPath('meta.total', 2);
})->with([
    'pending' => ['pending', 'completed'],
    'in progress' => ['in_progress', 'pending'],
    'completed' => ['completed', 'in_progress'],
]);

test('an invalid status filter returns 422', function (string $query, string $message): void {
    Sanctum::actingAs(User::factory()->create());

    $this->getJson("/api/tasks?{$query}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['status'])
        ->assertJsonPath('errors.status.0', $message);
})->with([
    'unknown status' => ['status=archived', 'The selected status is invalid.'],
    'multiple statuses' => ['status%5B%5D=completed', 'The selected status is invalid.'],
    'empty status' => ['status=', 'The status field is required.'],
]);
