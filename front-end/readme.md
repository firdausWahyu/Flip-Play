# FlipPlay Web Demo

Landing page, Vibe Grid, dan Creator Studio FlipPlay (HTML, Tailwind CSS v4, JavaScript murni) yang terhubung ke **flipplay-api** (Laravel 12, JWT, role user/creator, upload file).

## Halaman
| File | Fungsi | Akses |
|---|---|---|
| `index.html` | Landing page | Publik |
| `vibe-grid.html` | Daftar konten dari API (cari judul, filter aura) | Publik |
| `register.html`, `login.html` | Daftar dan masuk | Publik |
| `collection.html` | Koleksi pengguna (muncul di navbar setelah login) | Perlu login |
| `studio.html` | Creator Studio: tambah, ubah, hapus konten, upload cover | Hanya role creator |

## Konfigurasi
Base URL API ada di satu tempat: `js/config.js` (`API_URL`, bawaan `http://127.0.0.1:8000/api`). Contoh pengaturan backend ada di `.env.example`.

## Menjalankan backend (folder flipplay-api)
1. Nyalakan **MySQL** di XAMPP Control Panel, lalu buat database `flipplay` (phpMyAdmin) atau biarkan Laravel menawarkan membuatnya.
2. Salin `.env.example` backend menjadi `.env`, isi seperti `.env.example` di folder ini.
3. Jalankan:
   ```bash
   composer install
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate:fresh --seed
   php artisan storage:link
   php artisan serve        # http://127.0.0.1:8000
   ```

## Menjalankan web demo (folder ini)
```bash
npm install
npx @tailwindcss/cli -i ./src/main.css -o ./src/output.css --watch
```
Di terminal lain, sajikan lewat server lokal (jangan klik dua kali file HTML, karena halaman memakai JavaScript module):
- **Live Server** (VS Code): klik kanan `index.html` lalu **Open with Live Server**, atau
- `php -S localhost:5500` lalu buka `http://localhost:5500`.

## Akun demo
| Role | Email | Password |
|---|---|---|
| creator | creator@example.com | password |
| user | raka@example.com | password |

Akun baru lewat halaman Daftar selalu ber-role `user`. Akun creator hanya dibuat lewat seeder.

## Struktur JavaScript
```
js/config.js     base URL API
js/api.js        wrapper fetch, token dan role (localStorage), penanganan 401
js/ui.js         menu navbar sesuai role, pesan, error per field, loading tombol
js/nav.js        menyisipkan menu login/logout ke index dan vibe-grid
js/login.js, register.js, studio.js   logika halaman (studio.js berisi route guard)
js/vibe-grid.js  daftar konten dari API
```

## Dokumentasi dan pengujian API
- Endpoint: [docs/API.md](docs/API.md)
- Postman: import `docs/FlipPlay-API.postman_collection.json` dan jalankan folder secara berurutan. Request upload perlu memilih file gambar manual di tab Body.