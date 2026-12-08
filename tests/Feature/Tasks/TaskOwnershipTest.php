<?php

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravel\Sanctum\Sanctum;

pest()->use(LazilyRefreshDatabase::class);

test('task routes return 401 to guests', function (string $method, bool $targetsTask, array $payload): void {
    $task = $targetsTask ? Task::factory()->create() : null;
    $url = $task ? "/api/tasks/{$task->id}" : '/api/tasks';

    $response = $this->json($method, $url, $payload);

    $response->assertUnauthorized();
    $this->assertDatabaseCount('tasks', $targetsTask ? 1 : 0);
})->with([
    'list' => ['GET', false, []],
    'create' => ['POST', false, ['title' => 'Task']],
    'show' => ['GET', true, []],
    'replace' => ['PUT', true, ['title' => 'Changed', 'description' => null, 'status' => 'completed']],
    'update' => ['PATCH', true, ['title' => 'Changed']],
    'delete' => ['DELETE', true, []],
]);

test('task pagination includes only tasks belonging to the authenticated user', function (): void {
    $user = User::factory()->create();
    $ownTask = Task::factory()->for($user)->create();
    Task::factory()->create();
    Task::factory()->create(['user_id' => null]);

    $response = $this->withToken($user->createToken('task list')->plainTextToken)->getJson('/api/tasks?per_page=1');

    $response->assertOk()->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $ownTask->id)
        ->assertJsonPath('meta.total', 1)
        ->assertJsonPath('meta.last_page', 1);
});

test('task requests return 404 for a task owned by another user', function (string $method, array $payload): void {
    Sanctum::actingAs(User::factory()->create());
    $foreignTask = Task::factory()->create(['title' => 'Private', 'description' => 'Preserved.', 'status' => 'pending']);

    $response = $this->json($method, "/api/tasks/{$foreignTask->id}", $payload);

    $response->assertNotFound();
    $this->assertDatabaseHas('tasks', [
        'id' => $foreignTask->id,
        'user_id' => $foreignTask->user_id,
        'title' => 'Private',
        'description' => 'Preserved.',
        'status' => 'pending',
    ]);
})->with([
    'show' => ['GET', []],
    'replace' => ['PUT', ['title' => 'Changed', 'description' => null, 'status' => 'completed']],
    'replace with invalid fields' => ['PUT', []],
    'update' => ['PATCH', ['title' => 'Changed']],
    'update with invalid fields' => ['PATCH', ['title' => '']],
    'delete' => ['DELETE', []],
]);

test('direct access to a task without an assigned owner returns 404', function (): void {
    Sanctum::actingAs(User::factory()->create());
    $task = Task::factory()->create(['user_id' => null]);

    $response = $this->getJson("/api/tasks/{$task->id}");

    $response->assertNotFound();
});

test('creating a task with a supplied owner returns 422', function (): void {
    Sanctum::actingAs(User::factory()->create());
    $otherUser = User::factory()->create();

    $response = $this->postJson('/api/tasks', ['title' => 'Task', 'user_id' => $otherUser->id]);

    $response->assertUnprocessable()->assertJsonPath('errors.user_id.0', 'The user id field is prohibited.');
    $this->assertDatabaseCount('tasks', 0);
});

test('updating a task with a supplied owner returns 422 and preserves ownership', function (): void {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $task = Task::factory()->for($user)->create(['title' => 'Original']);
    Sanctum::actingAs($user);

    $response = $this->patchJson("/api/tasks/{$task->id}", ['title' => 'Changed', 'user_id' => $otherUser->id]);

    $response->assertUnprocessable()->assertJsonPath('errors.user_id.0', 'The user id field is prohibited.');
    $this->assertDatabaseHas('tasks', ['id' => $task->id, 'user_id' => $user->id, 'title' => 'Original']);
});
