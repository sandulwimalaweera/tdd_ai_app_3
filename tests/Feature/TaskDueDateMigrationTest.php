<?php

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\DatabaseMigrations;

pest()->use(DatabaseMigrations::class);

test('adding due dates keeps an existing task undated and preserves its owner', function (): void {
    $migration = require database_path('migrations/2026_12_08_080232_add_due_date_to_tasks_table.php');
    $migration->down();
    $user = User::factory()->create();
    $task = Task::factory()->for($user)->inProgress()->create(['title' => 'Existing task']);

    try {
        $migration->up();

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'title' => 'Existing task',
            'status' => 'in_progress',
            'user_id' => $user->id,
            'due_date' => null,
        ]);
    } finally {
        $user->delete();
    }
});
