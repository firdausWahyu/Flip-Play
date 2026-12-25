<?php

declare(strict_types=1);

namespace FlipPlay\Services;

use FlipPlay\Models\Media;

class Library
{
    /** @var Media[] */
    private array $items = [];

    public function add(Media $media): void
    {
        $this->items[$media->getId()] = $media;
    }

    /** @return Media[] */
    public function all(): array
    {
        return array_values($this->items);
    }

    public function findById(int $id): ?Media
    {
        return $this->items[$id] ?? null;
    }

    /** @return Media[] */
    public function searchByTitle(string $keyword): array
    {
        $found = array_filter(
            $this->items,
            fn(Media $media): bool => stripos($media->getTitle(), $keyword) !== false
        );

        return array_values($found);
    }
}