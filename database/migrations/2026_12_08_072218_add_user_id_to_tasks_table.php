<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $this->convertLegacyMyIsamTables();

        Schema::table('tasks', function (Blueprint $table) {
            $table->foreignUuid('user_id')->nullable()->constrained()->nullOnDelete();
            $table->index(['user_id', 'created_at', 'id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropForeign(['user_id']);
            $table->dropIndex(['user_id', 'created_at', 'id']);
            $table->dropColumn('user_id');
        });
    }

    private function convertLegacyMyIsamTables(): void
    {
        $connection = Schema::getConnection();

        if (! in_array($connection->getDriverName(), ['mysql', 'mariadb'], true)) {
            return;
        }

        $tableEngines = array_column(Schema::getTables($connection->getDatabaseName()), 'engine', 'name');

        foreach (['users', 'tasks'] as $table) {
            $prefixedTable = $connection->getTablePrefix().$table;

            if (strcasecmp($tableEngines[$prefixedTable] ?? '', 'MyISAM') === 0) {
                $wrappedTable = $connection->getQueryGrammar()->wrapTable($table);
                $connection->statement("ALTER TABLE {$wrappedTable} ENGINE=InnoDB");
            }
        }
    }
};
