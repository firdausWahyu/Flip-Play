<?php
declare(strict_types=1);

use FlipPlay\Models\Anime;
use FlipPlay\Models\Manga;
use FlipPlay\Models\Media;
use FlipPlay\Models\User;
use FlipPlay\Services\Library;


spl_autoload_register(function (string $class): void {
    $prefix = 'FlipPlay\\';

    if (strncmp($class, $prefix, strlen($prefix)) !== 0) {
        return;
    }

    $file = __DIR__ . '/src/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';

    if (is_file($file)) {
        require $file;
    }
});


function printTitle(string $text): void
{
    echo PHP_EOL . "=== {$text} ===" . PHP_EOL;
}

function printList(array $items): void
{
    if (count($items) === 0) {
        echo '(tidak ada hasil)' . PHP_EOL;
        return;
    }

    foreach ($items as $media) {
        echo '- ' . $media->getSummary() . PHP_EOL;
    }
}

$library = new Library();

printTitle('1. Menambahkan media ke library');
$mediaList = [
    new Anime(1, 'Attack on Titan', 'Action', 2013, 25, 'Wit Studio'),
    new Anime(2, 'Fullmetal Alchemist: Brotherhood', 'Adventure', 2009, 64, 'Bones'),
    new Anime(3, 'Violet Evergarden', 'Drama', 2018, 13, 'Kyoto Animation'),
    new Manga(4, 'Death Note', 'Thriller', 2003, 108, 'Tsugumi Ohba'),
    new Manga(5, 'Slam Dunk', 'Sports', 1990, 276, 'Takehiko Inoue'),
];

foreach ($mediaList as $media) {
    $library->add($media);
    echo 'Ditambahkan: ' . $media->getTitle() . PHP_EOL;
}

printTitle('2. Daftar media yang tersedia');
printList($library->all());

printTitle('3. Cari media berdasarkan judul');
foreach (['alchemist', 'death', 'xyz'] as $keyword) {
    echo "Kata kunci \"{$keyword}\":" . PHP_EOL;
    printList($library->searchByTitle($keyword));
}

printTitle('4. Detail media');
foreach ([2, 4, 99] as $id) {
    $media = $library->findById($id);
    echo $media !== null ? $media->getDetail() . PHP_EOL : "Media dengan ID {$id} tidak ditemukan." . PHP_EOL;
}

printTitle('5. Koleksi milik pengguna');
$user = new User('Raka');

foreach ([1, 3, 4, 1] as $id) {
    $media = $library->findById($id);

    if ($media === null) {
        continue;
    }

    $added = $user->addToCollection($media);
    echo $added
        ? "{$user->getName()} menambahkan \"{$media->getTitle()}\" ke koleksi." . PHP_EOL
        : "\"{$media->getTitle()}\" sudah ada di koleksi {$user->getName()}." . PHP_EOL;
}

echo PHP_EOL . "Koleksi {$user->getName()}:" . PHP_EOL;
printList($user->getCollection());