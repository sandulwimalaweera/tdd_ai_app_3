<?php

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

pest()->use(DatabaseMigrations::class);

test('adding task ownership preserves existing tasks and enforces the foreign key', function (bool $usesMyIsam): void {
    $migration = require database_path('migrations/2026_12_08_072218_add_user_id_to_tasks_table.php');
    $migration->down();

    if ($usesMyIsam) {
        DB::statement('ALTER TABLE tasks ENGINE=MyISAM');
        DB::statement('ALTER TABLE users ENGINE=MyISAM');
    }

    $taskId = (string) Str::uuid7();
    DB::table('tasks')->insert([
        'id' => $taskId,
        'title' => 'Existing task',
        'description' => 'Existing description',
        'status' => 'in_progress',
    ]);

    $migration->up();

    $this->assertDatabaseHas('tasks', [
        'id' => $taskId,
        'user_id' => null,
        'title' => 'Existing task',
        'description' => 'Existing description',
        'status' => 'in_progress',
    ]);

    expect(collect(Schema::getForeignKeys('tasks'))->firstWhere('foreign_table', 'users'))
        ->toMatchArray(['columns' => ['user_id'], 'foreign_columns' => ['id'], 'on_delete' => 'set null']);
})->with([
    'InnoDB tables' => [false],
    'legacy MyISAM tables' => [true],
]);
