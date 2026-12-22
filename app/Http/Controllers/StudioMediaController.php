<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Requests\UploadThumbnailRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;

// Creator Studio: hanya dapat diakses role creator
class StudioMediaController extends Controller
{
    // GET /api/studio/media
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::query()
            ->when($request->query('title'), fn ($query, $title) => $query->where('title', 'like', "%{$title}%"))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // POST /api/studio/media
    public function store(StoreMediaRequest $request): JsonResponse
    {
        $media = Media::create($request->validated());

        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    // GET /api/studio/media/{media}
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('users'));
    }

    // PUT/PATCH /api/studio/media/{media}
    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $media->update($request->validated());

        return new MediaResource($media);
    }

    // DELETE /api/studio/media/{media}
    public function destroy(Media $media): Response
    {
        $this->deleteThumbnail($media);
        $media->delete();

        return response()->noContent();
    }

    // POST /api/studio/media/{media}/thumbnail (multipart/form-data)
    public function uploadThumbnail(UploadThumbnailRequest $request, Media $media): MediaResource
    {
        $this->deleteThumbnail($media);

        $media->update([
            'thumbnail_path' => $request->file('thumbnail')->store('thumbnails', 'public'),
        ]);

        return new MediaResource($media);
    }

    private function deleteThumbnail(Media $media): void
    {
        if ($media->thumbnail_path) {
            Storage::disk('public')->delete($media->thumbnail_path);
        }
    }
}
