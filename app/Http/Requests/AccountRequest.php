<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AccountRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        if (is_string($this->email)) {
            $this->merge(['email' => strtolower($this->email)]);
        }
    }

    public function rules(): array
    {
        return $this->routeIs('signup') ? [
            'name' => 'required|string|max:80',
            'email' => 'required|email|max:254|unique:users',
            'password' => ['required', 'string', 'min:8', 'confirmed', function ($attribute, $value, $fail) {
                if (is_string($value) && strlen($value) > 72) {
                    $fail('Use at most 72 bytes for your password.');
                }
            }],
        ] : ['email' => 'required|email|max:254', 'password' => 'required|string'];
    }
}
