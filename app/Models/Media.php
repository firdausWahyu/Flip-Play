<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Media extends Model
{
    public const TYPES = ['anime', 'manga', 'drama', 'light_novel'];

    protected $table = 'media';

    protected $fillable = ['title', 'type', 'genre', 'release_year', 'description', 'thumbnail_path'];

    // Pengguna yang memasukkan media ini ke koleksinya
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'media_user')->withTimestamps();
    }
}
