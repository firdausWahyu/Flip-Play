<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\StudioMediaController;
use App\Http\Controllers\UserCollectionController;
use Illuminate\Support\Facades\Route;

// ===== Public route =====
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);

Route::get('media', [MediaController::class, 'index']);
Route::get('media/{media}', [MediaController::class, 'show']);

// ===== Protected route (wajib token JWT) =====
Route::middleware('auth:api')->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);

    // Koleksi pengguna yang sedang login
    Route::get('collection', [UserCollectionController::class, 'index']);
    Route::post('collection', [UserCollectionController::class, 'store']);
    Route::delete('collection/{media}', [UserCollectionController::class, 'destroy']);

    // Creator Studio (khusus role creator)
    Route::middleware('role:creator')->prefix('studio')->group(function () {
        Route::apiResource('media', StudioMediaController::class)->parameters(['media' => 'media']);
        Route::post('media/{media}/thumbnail', [StudioMediaController::class, 'uploadThumbnail']);
    });
});
