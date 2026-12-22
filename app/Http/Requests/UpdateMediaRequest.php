<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'required', 'string', 'max:255', Rule::unique('media', 'title')->ignore($this->route('media'))],
            'type' => ['sometimes', 'required', Rule::in(Media::TYPES)],
            'genre' => ['sometimes', 'required', 'string', 'max:100'],
            'release_year' => ['nullable', 'integer', 'between:1900,' . (now()->year + 1)],
            'description' => ['nullable', 'string'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi.',
            'title.unique' => 'Judul media sudah ada.',
        ];
    }
}
