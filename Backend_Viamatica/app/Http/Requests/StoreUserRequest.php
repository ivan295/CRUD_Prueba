<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreUserRequest extends FormRequest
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
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
         return [
            'nombres' => ['required', 'string', 'max:80'],
            'apellidos' => ['required', 'string', 'max:80'],
            'identificacion' => [
                'required',
                'digits:10',
                'unique:persona,identificacion',
                'not_regex:/(\d)\1{3}/',
            ],
            'fecha_nacimiento' => ['nullable', 'date'],
            'username' => [
                'required',
                'string',
                'alpha_num',
                'min:8',
                'max:20',
                'regex:/^(?=.*[A-Z])(?=.*\d)[A-Za-z0-9]+$/',
                'unique:users,username',
            ],
            'password' => [
                'required',
                'string',
                'min:8',
                'not_regex:/\s/',
                'regex:/[A-Z]/',
                'regex:/[^A-Za-z0-9\s]/',
            ],
            'rol_name' => ['required', 'string', 'exists:rol,rol_name'],
        ];
    }
}
