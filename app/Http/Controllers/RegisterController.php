<?php

namespace App\Http\Controllers;

use App\Http\Requests\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class RegisterController extends Controller
{
    public function __invoke(RegisterRequest $request): JsonResponse
    {
        return DB::transaction(function () use ($request): JsonResponse {
            try {
                $user = User::create($request->validated());
            } catch (UniqueConstraintViolationException $exception) {
                if (! User::whereEmail($request->validated('email'))->exists()) {
                    throw $exception;
                }
                throw ValidationException::withMessages(['email' => __('validation.unique', ['attribute' => 'email'])]);
            }

            return response()->json(['data' => [
                'access_token' => $user->createToken('sign-in')->plainTextToken,
                'token_type' => 'Bearer',
                'user' => new UserResource($user),
            ]], 201);
        });
    }
}
