# EasyBites Home-Baked

Toko kue kering dan roti rumahan EasyBites. Aplikasi Next.js 16 (App Router) dengan SQLite
bawaan Node.js, tanpa layanan eksternal.

Toko: http://127.0.0.1:4179 · Pengelolaan: http://127.0.0.1:4179/admin

## Menjalankan

```bash
npm install
npm run dev        # pengembangan, http://127.0.0.1:4179
npm run build      # build produksi
npm start          # jalankan hasil build
npm run typecheck  # TypeScript tanpa emit
```

Node.js 22.13 atau lebih baru diperlukan karena aplikasi memakai `node:sqlite` (modul bawaan,
masih eksperimental sehingga Node menampilkan peringatan saat mulai).

## Struktur

```
src/
  app/                     # route App Router
    (store)/               # toko publik: /, /katalog, /tips-resep
    admin/                 # /admin dan /admin/buku-resep
    api/                   # Route Handlers JSON
    uploads/               # penyaji foto unggahan dari data/uploads
  components/
    store/                 # karusel, katalog, kartu produk, dialog detail
    admin/                 # topbar, login, daftar konten, formulir editor
    recipes/               # buku resep dan kalkulator
    ui/                    # primitif bersama: ikon, dialog, field
  hooks/                   # favorit (localStorage), kalkulator resep
  lib/
    client/                # fetch browser + unggah foto
    content/               # tipe, seed, query, validasi katalog & artikel
    recipes/               # tipe, query, validasi resep
    auth.ts db.ts env.ts   # sesi admin, SQLite, konfigurasi
  styles/                  # tokens.css + base/store/admin/recipes.css
```

Aturan singkat:

- Halaman publik adalah Server Component yang membaca SQLite lalu menyerahkan data ke pulau
  klien (`CatalogBrowser`, `HeroCarousel`, formulir admin). Tidak ada `fetch` data di klien.
- Mutasi admin memanggil `/api/admin/*` lalu `router.refresh()`; tidak ada state toko global.
- Semua warna, radius, dan bayangan berasal dari `src/styles/tokens.css`. Jangan menulis hex
  langsung di komponen atau stylesheet lain.
- Validasi isian berada di `src/lib/content/validation.ts` dan `src/lib/recipes/validation.ts`,
  dipakai bersama oleh Route Handler.

## Gaya UI

Stylesheet dimuat berlapis dan tidak saling menimpa tema:

1. `tokens.css` — satu palet hangat, skala radius dan bayangan neumorphism untuk toko maupun admin.
2. `base.css` — reset, fokus, tombol, kerangka `dialog`, dan halaman fallback 404/error.
3. `store.css`, `admin.css`, `recipes.css` — tata letak per area; semuanya memakai token yang sama.
   Admin tidak lagi mendefinisikan ulang radius/bayangan, jadi kedua area tetap terasa satu produk.

Primitif bersama ada di `src/components/ui/`:

- `Modal` menangani `showModal`, Escape, klik backdrop, dan mengembalikan fokus ke tombol pembuka.
- `EditorDialog` menyediakan header, banner error yang selalu terlihat, dan footer Simpan/Batal.
- `ConfirmDialog` dipakai untuk hapus produk, artikel, dan resep.
- `form-fields.tsx` menyatukan label, hint, dan input agar formulir baru tidak menyalin markup.

Aturan praktis saat menambah UI:

- Jangan memberi garis tepi (`border`) pada tombol, kartu, atau input. Kedalaman dibentuk dari
  `--raised*` untuk permukaan dan `--pressed*` untuk kontrol terisi; garis hanya untuk pemisah
  struktural di dalam daftar, tabel, dan header/footer dialog.
- Target sentuh minimal 44×44 px; ikon saja wajib punya `aria-label`.
- Status tidak boleh dibedakan hanya lewat warna; sertakan teks.
- Setiap daftar punya keadaan kosong yang menjelaskan langkah berikutnya.
- Uji minimal 320, 375, 768, dan 1440 px, plus alur keyboard (Tab, Escape, fokus kembali).
- Jalankan `npm run typecheck` dan audit UI sebelum menutup pekerjaan.

## Data dan sesi

- `data/shop.sqlite` menyimpan katalog, artikel, beranda, status order, resep, dan sesi admin.
- Enam resep bawaan (termasuk resep pelengkap) berada di `src/lib/recipes/seed.ts` dan otomatis
  dimasukkan saat database baru dibuat atau saat server pertama kali menyentuh database lama
  melalui migrasi skema v3. Resep dengan nama yang sama atau ID yang sudah ada tidak ditimpa,
  jadi aman dijalankan berulang kali di VPS.
- `data/uploads/` menyimpan foto yang diunggah; disajikan melalui `/uploads/<nama>`.
- `data/admin-key.txt` dibuat otomatis saat pertama kali berjalan, kecuali
  `EASYBITES_ADMIN_KEY` diatur. Kunci hanya disimpan sebagai hash di memori.
- Sesi admin berupa token acak 32 byte; yang disimpan di SQLite hanya hash SHA-256-nya, dalam
  cookie `eb_session` (HttpOnly, SameSite=Strict, 8 jam).
- Ubah lokasi data dengan `EASYBITES_DATA`; aktifkan cookie Secure dengan `EASYBITES_HTTPS=1`
  bila berjalan di balik reverse proxy HTTPS.

Hentikan server sebelum menyalin folder `data/` sebagai cadangan. Jangan commit isi `data/`.

## SEO toko

URL kanonis, gambar pratinjau, data terstruktur, dan sitemap memakai
`https://easybites.ebite.biz.id` secara bawaan. Jika domain berganti, atur
`EASYBITES_SITE_URL` dengan alamat baru termasuk `https://` tanpa path, lalu
mulai ulang server. Pastikan reverse proxy meneruskan header Host publik
agar aplikasi tidak menganggap kunjungan ke toko sebagai akses lokal.

Server pengembangan dan alamat lokal memakai `noindex`. Atur `EASYBITES_NOINDEX=1`
untuk server pratinjau terpisah. Biarkan variabel ini kosong di produksi.
Periksa `/robots.txt` dan `/sitemap.xml` di domain utama sebelum mengirim sitemap
ke Google Search Console. Sitemap otomatis mengikuti status tayang di dashboard.

Untuk resep publik, tulis pengantar singkat, baris “Bahan” dengan daftar berawalan
`• ` atau `- `, lalu baris “Cara membuat” dengan langkah bernomor `1. `, `2. `,
dan seterusnya. Gunakan satu baris per bahan atau langkah. Artikel dengan format lain
tetap tampil sebagai teks biasa. Buku resep internal tidak masuk ke halaman publik.

## Status order

Toko tidak pernah "tutup": katalog, tips, dan resep tetap tayang, sementara strip status di bawah
header menjelaskan batch mana yang sedang berjalan. Empat status tersedia di tab **Status order**:

| Status | Yang tampil di toko |
| --- | --- |
| Tutup | "Tunggu kami di batch berikutnya" + tombol tanya kami |
| Terjadwal | "Batch terjadwal", tanggal buka, tombol pengingat |
| Buka | "Order dibuka", sisa slot dan tanggal tutup, tombol pesan via Instagram |
| Penuh | "Batch penuh", ajakan masuk waitlist |

- `terjadwal` otomatis tampil **buka** saat tanggal buka tiba (zona Asia/Jakarta), dan batch buka
  otomatis tampil **penuh** setelah tanggal tutup. Status lain murni manual, jadi pemilik bisa
  menimpanya kapan saja.
- Nama batch, tanggal buka/tutup, sisa slot, dan catatan singkat semuanya opsional. Bila catatan
  dikosongkan, kalimatnya disusun otomatis dari status dan tanggal.
- Status yang sama dipakai di header, strip status, dan dialog detail produk, sehingga tombolnya
  tidak pernah menawarkan sesuatu yang belum bisa dipesan.
- Pesanan besar atau kustom tetap bisa diajukan lewat Instagram pada status apa pun; tombol di
  strip selalu tersedia. Ini jalur kedua di samping batch reguler.
- Tombol admin berada di tab **Status order** pada `/admin`, lengkap dengan pratinjau strip dan
  ringkasan nilai tersimpan. Bila tanggal batch mengubah tampilan, pratinjau menjelaskan alasannya.
- Strip selalu berupa satu bar ringkas setinggi navbar di semua ukuran layar: label status, nama
  batch atau sisa slot, dan satu tombol; di ponsel tombolnya memendek (Tanya/Pesan/Ingatkan/
  Waitlist). Catatan lengkapnya tetap ada di DOM dan dibacakan pembaca layar.

## Halaman dan API

| Rute | Keterangan |
| --- | --- |
| `/` | Beranda: dua slide hero, pratinjau katalog, artikel terbaru |
| `/katalog` | Pencarian, filter kategori/favorit, dialog detail |
| `/katalog/[id]` | Halaman produk yang tayang |
| `/tips-resep` | Semua artikel yang tayang |
| `/tips-resep/[id]` | Halaman tips atau resep yang tayang |
| `/admin` | Masuk dan kelola produk, artikel, beranda, status order |
| `/admin/buku-resep` | Buku resep dan kalkulator bahan |

API: `GET /api/catalog`, `POST /api/login`, `POST /api/logout`, `POST /api/upload`,
`GET /api/admin`, `GET /api/admin/recipes`, `POST /api/admin/{products|articles|recipes}`,
`POST /api/admin/verify-key`, `PUT|DELETE /api/admin/{kind}/{id}`. Mengubah dan menghapus resep
lewat `PUT|DELETE /api/admin/recipes/{id}` wajib menyertakan `key` berisi kunci admin yang sama
dengan kunci masuk. Entri `home` dan `order` hanya bisa diubah lewat
`PUT /api/admin/{home|order}/{id}`; keduanya tidak bisa dibuat atau dihapus.

URL lama (`/index.html`, `/katalog.html`, `/tips-resep.html`) dialihkan permanen oleh
`next.config.ts`. Semua respons memakai header keamanan yang sama (CSP, nosniff, frame-ancestors).

## Kredit

Logo milik pemilik EasyBites. Foto produk dan hero merupakan ilustrasi ImageGen. Dua artikel awal
adalah contoh konten yang dapat disunting. Font Geist Sans dan lisensinya ada di `src/fonts/`.
