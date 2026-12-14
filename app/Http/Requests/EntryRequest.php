<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EntryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->isMethod('post') || $this->user()->can('update', $this->route('entry'));
    }

    public function rules(): array
    {
        return ['note' => 'required|string|max:1000', 'hour_key' => $this->isMethod('post') ? 'required|string|max:50' : 'prohibited'];
    }
}
