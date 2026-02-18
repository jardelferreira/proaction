<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class TenantInvitationStoreRequest extends FormRequest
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
            'name' => ['required', 'min:8','max:90'],
            'domain' => ['required', 'min:2','max:15'],
            'email' => ['required','email', 'unique:tenants,email'],
            'password' => ['required', 'confirmed',Password::defaults()],
            'legal_name' => ['required', 'min:8','max:90'],
            'document_type'=> ['required'],
            'document_number' =>  ['required'],
            'phone' => ['nullable'],
        ];
    }
}
