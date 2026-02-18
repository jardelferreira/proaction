<?php

namespace App\Http\Requests;

use Illuminate\Validation\Rules\Password;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class UserStoreRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required','min:8','max:220'],
            'email' => ['required','email','unique:users,email'],
            'password' => ['required', Password::defaults(),'confirmed'],
        ];
    }

    protected function prepareForValidation()
    {
        return $this->merge([
            'uuid' => Str::uuid(),
            'active' => true
        ]);
    }
}
