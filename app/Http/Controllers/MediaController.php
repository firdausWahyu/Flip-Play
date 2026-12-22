<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

// Endpoint publik: hanya membaca katalog media
class MediaController extends Controller
{
    // GET /api/media?title=...&type=...
    public function index(Request $request): AnonymousResourceCollection
    {
        $media = Media::query()
            ->when($request->query('title'), fn ($query, $title) => $query->where('title', 'like', "%{$title}%"))
            ->when($request->query('type'), fn ($query, $type) => $query->where('type', $type))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return MediaResource::collection($media);
    }

    // GET /api/media/{media}
    public function show(Media $media): MediaResource
    {
        return new MediaResource($media->load('users'));
    }
}
