<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use App\Models\User;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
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
    public function rules(): array {
    
        /** @var User $user */
        $user = $this->route('user');
        $personaId = $user->persona_id;

        return [
            'nombres' => ['sometimes', 'required', 'string', 'max:80'],
            'apellidos' => ['sometimes', 'required', 'string', 'max:80'],
            'identificacion' => [
                'sometimes',
                'required',
                'digits:10',
                'not_regex:/(\d)\1{3}/',
                Rule::unique('persona', 'identificacion')->ignore($personaId),
            ],
            'fecha_nacimiento' => ['sometimes', 'nullable', 'date'],
            'username' => [
                'sometimes',
                'required',
                'string',
                'alpha_num',
                'min:8',
                'max:20',
                'regex:/^(?=.*[A-Z])(?=.*\d)[A-Za-z0-9]+$/',
                Rule::unique('users', 'username')->ignore($user->id),
            ],
            'password' => [
                'sometimes',
                'required',
                'string',
                'min:8',
                'not_regex:/\s/',
                'regex:/[A-Z]/',
                'regex:/[^A-Za-z0-9\s]/',
            ],
        ];
    }
}
