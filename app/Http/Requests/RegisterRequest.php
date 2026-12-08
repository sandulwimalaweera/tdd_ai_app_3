<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RegisterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, array<mixed>> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:191'],
            'email' => ['bail', 'required', 'string', 'email', 'max:191', Rule::unique('users', 'email')],
            'password' => ['bail', 'required', 'string', 'min:8', 'confirmed', function (string $attribute, string $value, Closure $fail): void {
                if (strlen($value) > 72 || str_contains($value, chr(0))) {
                    $fail('Use a password of at most 72 bytes without null characters.');
                }
            }],
        ];
    }
}
