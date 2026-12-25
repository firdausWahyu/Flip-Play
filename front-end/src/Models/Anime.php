<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class Anime extends Media
{
    private int $episodes;
    private string $studio;

    public function __construct(int $id, string $title, string $genre, int $year, int $episodes, string $studio)
    {
        parent::__construct($id, $title, $genre, $year);
        $this->episodes = $episodes;
        $this->studio = $studio;
    }

    public function getType(): string
    {
        return 'Anime';
    }

    protected function getExtraInfo(): string
    {
        return sprintf('%d episode | Studio: %s', $this->episodes, $this->studio);
    }
}