<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Akun creator hanya dibuat lewat seeder (password: password)
        User::factory()->create(['name' => 'Creator FlipPlay', 'email' => 'creator@example.com', 'role' => 'creator']);
        User::factory()->create(['name' => 'Raka', 'email' => 'raka@example.com']);
        User::factory()->create(['name' => 'Sinta', 'email' => 'sinta@example.com']);

        $media = [
            ['Attack on Titan', 'anime', 'Action', 2013],
            ['Fullmetal Alchemist: Brotherhood', 'anime', 'Adventure', 2009],
            ['Violet Evergarden', 'anime', 'Drama', 2018],
            ['Death Note', 'manga', 'Thriller', 2003],
            ['Slam Dunk', 'manga', 'Sports', 1990],
        ];

        foreach ($media as [$title, $type, $genre, $year]) {
            Media::create([
                'title' => $title,
                'type' => $type,
                'genre' => $genre,
                'release_year' => $year,
            ]);
        }
    }
}
