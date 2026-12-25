<?php

declare(strict_types=1);

namespace FlipPlay\Models;

abstract class Media
{
    public function __construct(
        protected int $id,
        protected string $title,
        protected string $genre,
        protected int $year
    ) {
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    abstract public function getType(): string;

    abstract protected function getExtraInfo(): string;

    public function getSummary(): string
    {
        return sprintf('#%d [%s] %s (%d) - %s', $this->id, $this->getType(), $this->title, $this->year, $this->genre);
    }

    public function getDetail(): string
    {
        return $this->getSummary() . PHP_EOL . '    ' . $this->getExtraInfo();
    }
}