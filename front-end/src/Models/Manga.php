<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class Manga extends Media
{
    private int $chapters;
    private string $author;

    public function __construct(int $id, string $title, string $genre, int $year, int $chapters, string $author)
    {
        parent::__construct($id, $title, $genre, $year);
        $this->chapters = $chapters;
        $this->author = $author;
    }

    public function getType(): string
    {
        return 'Manga';
    }

    protected function getExtraInfo(): string
    {
        return sprintf('%d chapter | Penulis: %s', $this->chapters, $this->author);
    }
}