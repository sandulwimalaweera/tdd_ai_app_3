<?php

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Sanctum\Sanctum;

pest()->use(LazilyRefreshDatabase::class);

test('creates a task with a leap-day due date', function (): void {
    Sanctum::actingAs(User::factory()->create());

    $response = $this->postJson('/api/tasks', ['title' => 'Dated task', 'due_date' => '2028-02-29']);

    $response->assertCreated()->assertJsonPath('data.due_date', '2028-02-29');
    $this->assertDatabaseHas('tasks', ['id' => $response->json('data.id'), 'due_date' => '2028-02-29']);
});

test('returns the calendar date in the task list', function (): void {
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create(['due_date' => '2026-12-10']);
    Sanctum::actingAs($user);

    $response = $this->getJson('/api/tasks');

    $response->assertOk()
        ->assertJsonPath('data.0.id', $task->id)
        ->assertJsonPath('data.0.due_date', '2026-12-10');
});

test('sets a due date with a PATCH containing only the due date', function (): void {
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create();
    Sanctum::actingAs($user);

    $response = $this->patchJson("/api/tasks/{$task->id}", ['due_date' => '2026-12-10']);

    $response->assertOk()->assertJsonPath('data.due_date', '2026-12-10');
    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'due_date' => '2026-12-10']);
});

test('updates a due date when supplied and preserves it when omitted', function (string $method, array $payload, string $expectedDate): void {
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create(['due_date' => '2026-12-10']);
    Sanctum::actingAs($user);

    $response = $this->json($method, "/api/tasks/{$task->id}", $payload);

    $response->assertOk()->assertJsonPath('data.due_date', $expectedDate);
    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'due_date' => $expectedDate]);
})->with([
    'PATCH updates the due date' => ['PATCH', ['due_date' => '2026-12-11'], '2026-12-11'],
    'PATCH without a due date' => ['PATCH', ['status' => 'completed'], '2026-12-10'],
    'PUT without a due date' => ['PUT', ['title' => 'Updated', 'description' => null, 'status' => 'completed'], '2026-12-10'],
]);

test('clears a due date when it is explicitly null', function (): void {
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create(['due_date' => '2026-12-10']);
    Sanctum::actingAs($user);

    $response = $this->patchJson("/api/tasks/{$task->id}", ['due_date' => null]);

    $response->assertOk()->assertJsonPath('data.due_date', null);
    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'due_date' => null]);
});

test('returns 422 when creating a task with an invalid due date', function (string $dueDate, string $message): void {
    Sanctum::actingAs(User::factory()->create());

    $response = $this->postJson('/api/tasks', ['title' => 'Invalid date', 'due_date' => $dueDate]);

    $response->assertUnprocessable()->assertJsonPath('errors.due_date.0', $message);
    $this->assertDatabaseCount('tasks', 0);
})->with([
    'nonexistent day' => ['2027-02-29', 'The due date field must match the format Y-m-d.'],
    'date-time' => ['2026-12-10T00:00:00Z', 'The due date field must match the format Y-m-d.'],
    'before the database range' => ['0999-12-31', 'The due date field must be a date after or equal to 1000-01-01.'],
    'after the database range' => ['10000-01-01', 'The due date field must match the format Y-m-d.'],
]);

test('returns 422 when updating a task with an invalid due date', function (): void {
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->create(['title' => 'Original title']);
    Sanctum::actingAs($user);

    $response = $this->patchJson("/api/tasks/{$task->id}", ['title' => 'New title', 'due_date' => '2026-13-10']);

    $response->assertUnprocessable()->assertJsonPath('errors.due_date.0', 'The due date field must match the format Y-m-d.');
    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'title' => 'Original title', 'due_date' => null]);
});
