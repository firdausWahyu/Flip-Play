<?php

namespace App\Http\Controllers;

use App\Http\Requests\AddToCollectionRequest;
use App\Http\Resources\UserResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// Koleksi milik pengguna yang sedang login (berdasarkan token)
class UserCollectionController extends Controller
{
    // GET /api/collection
    public function index(Request $request): UserResource
    {
        return new UserResource($request->user()->load('collection'));
    }

    // POST /api/collection
    public function store(AddToCollectionRequest $request): JsonResponse
    {
        $user = $request->user();
        $result = $user->collection()->syncWithoutDetaching([$request->validated('media_id')]);
        $added = count($result['attached']) > 0;

        return response()->json([
            'message' => $added ? 'Media ditambahkan ke koleksi.' : 'Media sudah ada di koleksi.',
            'data' => UserResource::make($user->load('collection'))->resolve(),
        ], $added ? 201 : 200);
    }

    // DELETE /api/collection/{media}
    public function destroy(Request $request, Media $media): JsonResponse
    {
        $request->user()->collection()->detach($media->id);

        return response()->json(['message' => 'Media dihapus dari koleksi.']);
    }
}
