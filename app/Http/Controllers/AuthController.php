<?php

namespace App\Http\Controllers;

use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AuthController extends Controller
{
    // POST /api/auth/register
    public function register(RegisterRequest $request): JsonResponse
    {
        // refresh() mengambil nilai default role dari database
        $user = User::create($request->validated())->refresh();

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'data' => $this->profile($user),
        ], 201);
    }

    // POST /api/auth/login
    public function login(LoginRequest $request): JsonResponse
    {
        $token = auth('api')->attempt($request->validated());

        if (! $token) {
            return response()->json(['message' => 'Email atau password salah.'], 401);
        }

        return response()->json([
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => auth('api')->factory()->getTTL() * 60,
            'user' => $this->profile(auth('api')->user()),
        ]);
    }

    // POST /api/auth/logout
    public function logout(): JsonResponse
    {
        auth('api')->logout();

        return response()->json(['message' => 'Logout berhasil.']);
    }

    // GET /api/auth/me
    public function me(): JsonResponse
    {
        return response()->json(['data' => $this->profile(auth('api')->user())]);
    }

    private function profile(User $user): array
    {
        return $user->only(['id', 'name', 'email', 'role']);
    }
}
