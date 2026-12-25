<?php

declare(strict_types=1);

namespace FlipPlay\Models;

class User
{
    /** @var Media[] */
    private array $collection = [];

    public function __construct(private string $name)
    {
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function addToCollection(Media $media): bool
    {
        if (isset($this->collection[$media->getId()])) {
            return false;
        }

        $this->collection[$media->getId()] = $media;
        return true;
    }

    /** @return Media[] */
    public function getCollection(): array
    {
        return array_values($this->collection);
    }
}