# Task Tracker

A full-stack task management application for creating, organizing, filtering, updating, and deleting personal tasks. The Laravel API uses UUID-based users and tasks with Sanctum bearer-token authentication, while the React frontend provides sign-in, registration, dashboard, and account experiences.

## Features

- Register and sign in with bearer-token authentication
- View the authenticated user's profile
- Create, list, update, show, and delete tasks
- Filter tasks by `pending`, `in_progress`, or `completed` status
- Assign due dates to tasks
- Keep the browser session persisted for authenticated users
- Protect task APIs and user data with Sanctum authentication
- Use UUID primary keys for users and tasks
- Run a focused Pest test suite for authentication, tasks, ownership, UUIDs, and migrations

## Tech Stack

### Backend

- PHP 8.3+
- Laravel 13
- Laravel Sanctum 4
- SQLite by default
- Pest 4 for feature and unit tests
- Laravel Pint for PHP formatting

### Frontend

- React 19
- TypeScript 6
- Vite 8
- React Router 8
- Redux Toolkit 2
- Redux Persist
- Axios
- Tailwind CSS 4

## Project Structure

```text
app/
  Enums/                 Task status values
  Http/Controllers/      Registration, sign-in, sign-out, and task endpoints
  Http/Requests/         API validation rules
  Http/Resources/        API response transformations
  Models/                User and Task Eloquent models

database/
  migrations/            Users, tasks, cache, queues, Sanctum tokens, UUID changes
  factories/             Test data factories
  seeders/               Database seeders

routes/
  api.php                Public authentication and protected task routes

frontend/
  src/
    app/                 Redux store and top-level route configuration
    components/          Shared UI, including application branding
    features/            Authentication, dashboard, and task modules
    main.tsx             React entry point

tests/                    Pest unit and feature tests
```

## How It Works

The React application is mounted from `frontend/src/main.tsx` and wrapped with Redux and persisted session state. Routes in `frontend/src/app/App.tsx` send unauthenticated users to sign-in or registration and protected users to the dashboard.

The frontend calls Laravel through `/api`. Vite proxies API requests to `http://127.0.0.1:8000` by default. Laravel routes in `routes/api.php` expose registration, sign-in, sign-out, profile, and task CRUD endpoints. Task and sign-out endpoints require a Sanctum bearer token.

The `TaskController` reads and modifies only tasks belonging to the authenticated user. `Task` and `User` use UUID primary keys; tasks belong to a user and may have one of the `pending`, `in_progress`, or `completed` statuses. Due dates are persisted and cast to dates in the Eloquent model.

## API Overview

| Method | Endpoint | Authentication | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/register` | No | Create a user account |
| `POST` | `/api/sign-in` | No | Sign in and receive an access token |
| `POST` | `/api/sign-out` | Bearer token | Revoke the current session |
| `GET` | `/api/user` | Bearer token | Get the authenticated user |
| `GET` | `/api/tasks` | Bearer token | List tasks; optionally filter by status |
| `POST` | `/api/tasks` | Bearer token | Create a task |
| `GET` | `/api/tasks/{task}` | Bearer token | Show a task |
| `PUT/PATCH` | `/api/tasks/{task}` | Bearer token | Update a task |
| `DELETE` | `/api/tasks/{task}` | Bearer token | Delete a task |

## Requirements

- PHP 8.3 or newer
- Composer
- Node.js and npm
- SQLite support for the default database configuration

## Setup

1. Clone the repository and enter it:

```bash
git clone https://github.com/sandulwimalaweera/tdd_ai_app_3.git
cd tdd_ai_app_3
```

2. Install dependencies, create the environment file, generate an application key, migrate the database, and build the frontend:

```bash
composer run setup
```

The setup script copies `.env.example` to `.env` if needed, installs Composer dependencies, generates `APP_KEY`, runs migrations, installs frontend dependencies, and builds the React application.

## Running the Application

Start Laravel and the frontend development server:

```bash
composer run dev
```

Laravel is available at `http://127.0.0.1:8000` and the Vite development server provides the React application. If the services are started separately, use:

```bash
php artisan serve
npm run dev
```

To build the frontend for production:

```bash
npm run build
```

## Database

The default `.env.example` configuration uses SQLite. Before the first migration, ensure `database/database.sqlite` exists:

```bash
touch database/database.sqlite
php artisan migrate
```

The migration set creates framework tables, UUID-based users and tasks, Sanctum personal access tokens, task ownership, and task due dates.

## Testing

Run the complete Pest test suite:

```bash
composer test
```

Run Artisan tests directly:

```bash
php artisan test
```

The tests cover registration and sign-in, session sign-out, task CRUD operations, status filtering, task ownership, due dates, and UUID migration behavior.

## Code Quality

Format the PHP codebase with Pint:

```bash
./vendor/bin/pint
```

Lint the React codebase:

```bash
npm --prefix frontend run lint
```

## Environment Configuration

Key backend settings live in `.env`:

- `APP_URL=http://localhost:8000`
- `DB_CONNECTION=sqlite`
- `SESSION_DRIVER=database`
- `CACHE_STORE=database`
- `QUEUE_CONNECTION=database`

Set `LARAVEL_API_URL` in `frontend/.env` only if the Laravel API should be reached at a different address. It defaults to `http://127.0.0.1:8000`.

## License

The Laravel framework is MIT licensed. This project's license should be added explicitly if it differs from the framework dependency.
