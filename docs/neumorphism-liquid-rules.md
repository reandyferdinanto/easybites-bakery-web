> Dokumen proyek EasyBites. Versi skill global ada di C:/Users/eluon/.config/opencode/skills/neumorphism-liquid-effect/SKILL.md.
> Sumber kebenaran tetap kode di src/styles/ dan komponen terkait; perbarui dokumen ini bila aturan CSS berubah.

# Neumorphism & Liquid Effect — Rules dari EasyBites

Semua aturan di bawah diambil dari implementasi nyata di repo EasyBites, bukan teori umum.
Kalau ragu, buka file sumber di tabel pertama; kode di sana yang menang.

## 1. Sumber kebenaran

| File | Isi |
| --- | --- |
| `C:\reandy\easybites-bakery\src\styles\tokens.css` | Satu-satunya sumber warna, radius, bayangan, easing |
| `C:\reandy\easybites-bakery\src\styles\base.css` | Reset, tombol, fokus, dialog, order-banner glass |
| `C:\reandy\easybites-bakery\src\styles\store.css` | `.liquid-track`, nav/dock, kartu toko, dough-fold |
| `C:\reandy\easybites-bakery\src\styles\admin.css` | Panel admin dengan token yang sama |
| `C:\reandy\easybites-bakery\src\styles\recipes.css` | Widget buku resep di atas token admin |
| `C:\reandy\easybites-bakery\src\components\store\store-shell.tsx` | `NavLabel`: `data-pressed` + `useLinkStatus` |
| `C:\reandy\easybites-bakery\src\components\store\article-list.tsx` | `trackCardLiquid`: menulis `--liquid-x/y` lewat `pointermove` untuk sheen kartu jurnal |
| `C:\reandy\easybites-bakery\src\components\store\*.tsx` | Markup `.liquid-track` di nav, tabs, filter, dots |
| `C:\reandy\easybites-bakery\README.md` | Ringkasan aturan UI proyek |
| `C:\reandy\easybites-bakery\.ui-craft\brief.md` | Batasan belajar tambahan (posisi ikon dock) |

## 2. Prinsip inti

1. **Light-only porcelain.** Latar kertas `--paper`, permukaan `--surface*`; tidak ada mode gelap
   bawaan. `color-scheme: light`.
2. **Kedalaman = bayangan, bukan border.** Permukaan dan kontrol tidak memakai `border`; naik/turun
   dibentuk dari pasangan bayangan: cahaya putih di kiri-atas, shade slate dingin di kanan-bawah.
3. **Satu aksen hangat.** Oranye (`--accent`, `--accent-ink`) hanya untuk label aktif, ikon, focus
   ring, indikator kecil. Tombol utama tetap porselen dengan teks oranye tua (`--action-ink`), bukan
   bidang oranye penuh.
4. **Gerak terasa fisik.** Tekan = langsung (`transition-duration: 0s`) masuk ke `--pressed`; lepas =
   kembali lembut. Indikator tab/nav "cair": ujung depan cepat, ujung belakang lambat.
5. **Semantik dulu.** Aktif memakai `aria-current` / `aria-pressed`; state visual mengikuti atribut
   itu. Semua gerak wajib punya jalur `prefers-reduced-motion`.

## 3. Token wajib (copy dari `tokens.css`)

```css
:root {
  color-scheme: light;
  --paper: #f0f1f6;
  --surface: #f1f3f7;
  --surface-2: #f8f9fb;
  --field: #edf0f5;
  --ink: #303337;
  --ink-soft: #424850;
  --muted: #5f6875;
  --edge: #d9dfe7;
  --line-soft: #e1e5eb;
  --line-strong: #cbd2dc;

  --accent: #ef7a1e;
  --accent-ink: #ad4405;
  --on-accent: #2b1c12;
  --peach: #f8cdb6;
  --tint: #fde6d4;
  --tint-soft: #fcf0e7;
  --ring: #ef7a1e4d;
  --scrim: #2b211ba8;
  --danger: #b8341f;
  --danger-bg: #fdeae4;

  --action-bg: var(--surface-2);
  --action-bg-hover: var(--tint-soft);
  --action-ink: var(--accent-ink);

  --glow-sm: #ffffffb3;
  --glow-md: #ffffffcc;
  --glow-lg: #ffffffd9;
  --highlight-glow: #ffffff99;
  --shade-sm: #96abc347;
  --shade-md: #90a6c06b;
  --shade-lg: #899fb975;
  --inset-shade-sm: #99afc644;
  --inset-shade-md: #99afc65c;

  --raised-sm: -3px -3px 7px var(--glow-sm), 3px 4px 7px -1px var(--shade-sm);
  --raised: -5px -5px 11px var(--glow-md), 5px 7px 10px -2px var(--shade-md);
  --raised-lg: -6px -6px 14px var(--glow-lg), 6px 9px 14px -3px var(--shade-lg);
  --pressed-sm: inset 2px 2px 6px var(--inset-shade-sm), inset -2px -2px 6px var(--glow-sm);
  --pressed: inset 3px 3px 9px var(--inset-shade-md), inset -3px -3px 9px var(--glow-md);

  --r-sm: 12px;
  --r-md: 18px;
  --r-lg: 24px;
  --r-xl: 32px;
  --r-pill: 999px;
  --ease-out: cubic-bezier(.22, .72, .28, 1);
}
```

Aturan retokenize untuk proyek lain:

- Shade bukan abu-abu netral/pure black: ambil hue dingin dari warna kertas (di EasyBites slate
  kebiruan) dengan alpha rendah (27-46%). Glow putih alpha 70-85%.
- `--inset-shade` sedikit lebih terang dari `--shade` karena bayangan masuk tidak boleh sekeras
  bayangan keluar.
- Jangan meng-hardcode hex/rgb di komponen atau stylesheet lain; hanya file token yang boleh.
- Jangan membalik token untuk mode gelap. Dark mode = desain terpisah (permukaan naik, highlight
  rendah, tanpa glow putih besar), bukan invert.

## 4. Aturan Neumorphism

### 4.1 Elevasi

| Token | Dipakai untuk |
| --- | --- |
| `--raised-sm` | Tombol, tombol ikon bulat, chip, pill, tombol file |
| `--raised` | Kartu produk, tile, kapsul, widget, panel |
| `--raised-lg` | Hero cover, dialog, kartu login, dock navigasi mengambang |
| `--pressed-sm` | Input, search, pill status, notice, well/blank state, latar segmented track, item terpilih konvensional |
| `--pressed` | Tombol saat `:active`, kartu terpilih, indikator nav desktop |

- Permukaan raised memakai `background` dari keluarga `--surface*` yang serasi dengan induknya.
  Jangan menaruh kartu raised di atas latar yang kontras tanpa menyesuaikan shade.
- Saat hover (hanya `@media (hover: hover)`): naik satu langkah (`--raised-sm` → `--raised`, atau
  `--raised` → `--raised-lg`) plus `background: var(--surface-2)` atau `--tint`; aktif langsung
  `box-shadow: var(--pressed); transition-duration: 0s`.
- Tombol nonaktif: `cursor: not-allowed; opacity: .5-.6`; jangan ubah bayangan.
- Fokus: `:focus-visible { outline: 3px solid var(--accent-ink); outline-offset: 3px; }`. Field
  memakai `box-shadow: var(--pressed-sm), 0 0 0 3px var(--ring)` dan `outline: 0` hanya karena ada
  pengganti itu. Jangan pernah `outline: none` tanpa pengganti.

### 4.2 Pola dasar

Global (dari `base.css`):

```css
button { border: 0; padding: 0; background: none; cursor: pointer; }
@media (hover: hover) {
  :is(button, .button, .tlink, .rail-tool):not(:disabled, [aria-disabled="true"], [aria-busy="true"]):hover {
    box-shadow: var(--raised-sm);
  }
}
:is(button, .button, .tlink, .rail-tool):not(:disabled, [aria-disabled="true"], [aria-busy="true"]):active {
  box-shadow: var(--pressed);
  transition-duration: 0s;
}
:focus-visible { outline: 3px solid var(--accent-ink); outline-offset: 3px; }
```

- Tombol: `min-height: 44px`, `border-radius: var(--r-pill)` (atau `--r-md` di toolbar), `--raised-sm`,
  font 570 `.94rem`, transisi eksplisit `background-color 140ms var(--ease-out), box-shadow 140ms var(--ease-out), color 140ms var(--ease-out)`.
- Tombol utama `.primary/.sunshine` = porselen (`--action-bg`) + label `--accent-ink`. CTA navbar
  dan tombol order banner ikon-saja: lingkaran 44 px `--r-pill` berisi ikon Instagram 20 px
  (navbar) / 18 px (order banner), tanpa garis bawah; wajib `aria-label`. CTA navbar tetap
  menaik ke `--raised` + `--action-bg-hover` saat hover.
- Ikon-saja: lingkaran penuh, pusat `display: grid; place-items: center`, minimal 30-44 px visual
  dengan area sentuh 44 px (pseudo `::after` inset negatif bila visual lebih kecil), `aria-label`.
- Input: `background: var(--field); border: 0; border-radius: var(--r-sm); min-height: 44px;
  box-shadow: var(--pressed-sm)`; focus menambah ring; placeholder `--muted`. Search bar berbentuk
  pill dengan `--pressed-sm`.
- Terpilih/aktif konvensional (di luar `.liquid-track`): latar `--tint`, `box-shadow: var(--pressed-sm)`,
  teks `--accent-ink` (contoh `.favorite[aria-pressed="true"]`, rail admin, notice, kartu resep).
  Untuk kategori aktif, disc memakai `--brand-gold` + `--pressed-sm`; sisanya tetap tenang.
- Kartu: `border-radius: var(--r-lg)`, `background: var(--surface)`, `box-shadow: var(--raised)`;
  hover `--surface-2` + `--raised-lg`. Tanpa border.
- Radius bersarang: radius induk >= radius anak. `--r-md` di dalam `--r-lg`, `--r-sm` di dalam
  `--r-md`, dsb. Jangan pakai radius besar seragam untuk semua kotak.

### 4.3 Garis, pemisah, dan pengecualian glass

- Border hanya untuk pemisah struktural: garis daftar (`border-top: 1px solid var(--edge)`), atau
  pemisah inset berupa bayangan:
  `box-shadow: inset 0 10px 12px -14px var(--shade-md), inset 0 1px 0 var(--glow-md)` (footer,
  header/footer dialog, grup form). Tidak untuk mendekorasi tombol/kartu/input.
- **Satu-satunya permukaan glass** adalah strip status order `.order-banner`:
  latar `linear-gradient(135deg, color-mix(in srgb, var(--surface-2) 82%, transparent), color-mix(in srgb, var(--peach) 64%, transparent))`,
  `box-shadow: var(--raised), inset 0 1px 0 var(--glow-lg), inset 0 0 0 1px color-mix(in srgb, var(--glow-lg) 75%, transparent), 0 10px 20px -15px color-mix(in srgb, var(--accent) 80%, transparent)`,
  `-webkit-backdrop-filter: blur(16px) saturate(1.45); backdrop-filter: blur(16px) saturate(1.45)`.
  Jangan menjadikan `backdrop-filter` default kartu; satu permukaan sengaja saja.

### 4.4 State wajib

- Loading: spinner `14px`, border `2px solid currentColor`, `border-top-color: transparent`,
  `animation: admin-spin 700ms linear infinite`, tombol `aria-busy="true"` + `cursor: progress`.
- Kosong: `.blank`/`.empty` memakai `--field` + `--pressed-sm`, menjelaskan alasan + aksi berikutnya;
  disc ikon `--tint` + `--raised-sm`.
- Error: `--danger-bg` + `--pressed-sm` + teks `--danger`; notice/feedback sukses memakai `--tint`
  + `--pressed-sm` + `--accent-ink`; status tidak boleh dibedakan hanya lewat warna.
- Partial/disabled: `opacity` untuk disabled, `aria-disabled`/`aria-busy` dicek di selektor hover/active.
- Form: label selalu ada, error dekat field, `aria-describedby`; dialog native dengan `dialog::backdrop { background: var(--scrim); }`, animasi `dialog-in 180ms ease-out` (opacity + translateY(7px)) hanya di `prefers-reduced-motion: no-preference`.

## 5. Aturan Liquid Effect

### 5.1 Anatomi `.liquid-track`

Komponen: kontainer grid berisi kontrol langsung (button/link) dengan `aria-pressed="true"` atau
`aria-current`; `::before` adalah indikator tunggal yang meluncur dan berubah bentuk.

```css
.liquid-track {
  --track-gap: 0px;
  --track-radius: var(--r-pill);
  --liquid-index: 0;
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: var(--track-gap);
}
.liquid-track > button { position: relative; }
.storefront .liquid-track > button:is(:hover, :active):not(.phone-playback) { box-shadow: none; }

.liquid-track:has(> :nth-child(2):is([aria-current], [aria-pressed="true"])) { --liquid-index: 1; }
.liquid-track:has(> :nth-child(3):is([aria-current], [aria-pressed="true"])) { --liquid-index: 2; }
.liquid-track:has(> :nth-child(4):is([aria-current], [aria-pressed="true"])) { --liquid-index: 3; }
.liquid-track:has(> :nth-child(5)[aria-current]) { --liquid-index: 4; }

@property --liquid-lead {
  syntax: '<number>';
  inherits: false;
  initial-value: 0;
}
@property --liquid-tail {
  syntax: '<number>';
  inherits: false;
  initial-value: 0;
}

.liquid-track::before {
  content: '';
  position: absolute;
  grid-area: 1 / 1 / 2 / 2;
  inset: 0;
  pointer-events: none;
  border-radius: var(--track-radius);
  background: var(--track-fill, var(--surface-2));
  box-shadow: var(--track-shadow, var(--raised-sm));
  --step: calc(100% + var(--track-gap));
  --liquid-lead: var(--liquid-index);
  --liquid-tail: var(--liquid-index);
  --stretch: max(calc(var(--liquid-lead) - var(--liquid-tail)), calc(var(--liquid-tail) - var(--liquid-lead)));
  transform: translateX(calc((var(--liquid-lead) + var(--liquid-tail)) * var(--step) / 2))
    scale(calc(1 + var(--stretch)), max(.7, 1 - var(--stretch) * .2));
}

@media (prefers-reduced-motion: no-preference) {
  .liquid-track::before {
    transition: --liquid-lead 210ms var(--ease-out), --liquid-tail 300ms cubic-bezier(.4, 0, .2, 1);
  }
}
```

Cara kerjanya (jangan diubah tanpa memahami):

- `--liquid-lead` dan `--liquid-tail` berangkat dari indeks yang sama tetapi tiba beda waktu
  (lead ~70% durasi tail; lead `--ease-out`, tail `cubic-bezier(.4, 0, .2, 1)`).
- `translateX` memakai titik tengah keduanya → indikator bergerak sambil meregang.
- `--stretch` = jarak lead-tail → `scaleX(1 + stretch)` memanjang menutup celah, `scaleY` menyusut
  hingga 0.8 (`max(.7, ...)`) → sensasi cair/melastis, lalu kembali ke 1 saat tail menyusul.
- `@property` wajib: tanpa registrasi `<number>`, transisi custom property tidak terinterpolasi.
  `inherits: false` menjaga tiap track punya nilai sendiri.
- Indeks default 0; aktif mengikuti `aria-current`/`aria-pressed` lewat `:has`, jadi state aktif
  tetap benar tanpa JS dan tanpa transisi saat reduced motion.
- Bila butuh lebih dari 4 item toggle, tambahkan aturan nth-child berikutnya (dan untuk item ke-5
  perluas `[aria-current]` menjadi `:is([aria-current], [aria-pressed="true"])`).

### 5.2 Varian track yang terverifikasi

| Track | `--track-gap` | `--track-radius` | `--track-fill` | `--track-shadow` | Catatan |
| --- | --- | --- | --- | --- | --- |
| `.nav nav` desktop | 0 | `--r-pill` | `--tint` | `--pressed` | Kapsul luar `--surface` + `--raised`, padding 6px; hover/focus desktop ikut memindah indeks |
| `.slide-switch` | 4px | `--r-pill` | default `--surface-2` | default `--raised-sm` | Luar `--field` + `--pressed-sm`, padding 4px |
| `.tabs` | 6px (mobile 4px) | `--r-md` (mobile `--r-sm`) | default | default | Luar `--field` + `--pressed-sm`, radius `--r-lg`; tombol min 72px, kolom |
| `.phone-filters` | 0 | `14px` | `--tint` | `--pressed-sm` | Luar `--surface` + `--raised-sm` |
| `.phone-hero-controls` | 2px | `--r-pill` | `--tint` | `--pressed-sm` | Grid `repeat(2, minmax(0, 6.5rem)) 1fr`; tombol playback dikecualikan |
| `.rotator-dots` | 0 | `--r-pill` | `--accent-ink` | `none` | `--step: 36px; inset: 14px 8px; z-index: 1`; titik 8px `--muted`, indikator jadi pill 20x8 |

Aturan track:

- Item di dalam track **tidak boleh** punya bayangan raised/pressed sendiri; hover/active global
  shadow dimatikan. Indikator yang membawa bayangan/latar. Teks item hanya berubah warna
  (`140ms var(--ease-out)`), warna aktif `--accent-ink` (phone filter memakai `--action-ink`).
- Background track dalam (`.field`, `.surface`) memakai `--pressed-sm`; indikator default memakai
  `--surface-2` + `--raised-sm` (jadi tonjolan di dalam lekukan). Varian nav/mobile memakai thumb
  `--tint` + pressed untuk pilihan yang lebih dalam.
- Hover preview indeks hanya di nav desktop (`@media (min-width: 681px) and (hover: hover)`) dan
  `:focus-visible` di nav; track toggle lain hanya bereaksi pada klik/`aria-pressed`, hover cuma
  mengubah warna teks. Jangan membuat tab melompat saat hover.
- `::before` berada di grid cell pertama dan di belakang item (`> button { position: relative }`).
  Jangan menambahkan `overflow: hidden` yang memotong indikator atau `z-index` sembarangan.

### 5.3 Dock mobile dan state antisipatif (press/pending)

Breakpoint `max-width: 680px`:

- Nav menjadi dock tetap: `position: fixed; inset: auto 12px calc(10px + env(safe-area-inset-bottom)) 12px; z-index: 4; --track-radius: var(--r-md); border-radius: var(--r-lg); box-shadow: var(--raised-lg);`.
  Fade gradien `.nav::after` (tinggi `88px + safe-area`, `linear-gradient(to top, var(--paper) 58%, transparent)`, `z-index: 3`, `pointer-events: none`) menjaga kontras di atas konten.
- Lead/tail lebih cepat: `--liquid-lead 200ms var(--ease-out), --liquid-tail 280ms cubic-bezier(.4, 0, .2, 1)`.
- `NavLabel` (client component) membungkus ikon + label di dalam `Link`:

```tsx
import Link, { useLinkStatus } from 'next/link';
import { useState } from 'react';

function NavLabel({ item }: { item: { label: string } }) {
  const { pending } = useLinkStatus();
  const [pressed, setPressed] = useState(false);
  return (
    <span
      className="nav-label"
      data-pressed={pressed || undefined}
      data-pending={pending || undefined}
      onPointerDown={(event) => {
        if (event.isPrimary && event.button === 0) setPressed(true);
      }}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
    >
      {/* <Icon name={item.icon} /> {item.label} */}
    </span>
  );
}
```

- CSS mengurutkan prioritas indeks: `data-pending` lalu `data-pressed` menimpa `--liquid-index`
  sehingga blob mengikuti jari, lalu menunggu link pending, lalu `aria-current` mengambil alih saat
  navigasi selesai. Saat ada `[data-pending]`, warna item `aria-current` diturunkan ke `--ink-soft`
  agar tidak ada dua item yang terlihat aktif.
- Tekan: `.nav-label[data-pressed] { transform: translateY(1px) scale(.94); }` dengan
  `80ms ease-out` + `box-shadow: var(--pressed-sm)`. Lepas: kembali dengan
  `240ms cubic-bezier(.2, 1.6, .4, 1)` (spring ringan).
- Ikon aktif/pending terangkat: `transform: translateY(-1px) scale(1.05)` dengan
  `280ms cubic-bezier(.2, 1.8, .4, 1) 80ms`; ikon dasar `160ms var(--ease-out)`.
- Ruang untuk pantulan ikon: `.nav-label` `min-height: 52px; padding: 9px 4px 7px; gap: 4px;
  flex-direction: column; align-items: center; justify-content: center`. Jangan mengisi padding atas
  sampai ikon menempel ke inset shadow (pelajaran di `.ui-craft/brief.md`).

### 5.4 Bentuk organik dan gerak lain

```css
.cover-photo { border-top-left-radius: 70% 60%; overflow: hidden; }
.product-photo { border-top-left-radius: 70% 38%; overflow: hidden; }
@media (prefers-reduced-motion: no-preference) {
  .cover-photo { animation: dough-fold 3s ease-in-out alternate 2; }
  @keyframes dough-fold { to { border-top-left-radius: 63% 65%; } }
}
```

- Hanya satu sudut pada elemen foto/gambar dekoratif; jangan pada kartu teks, tombol, input, atau
  semua sudut sekaligus. Selalu `overflow: hidden` pada wadah foto.
- `dough-fold` = adonan mengembang pelan, bukan blob morph acak: durasi 3s, `alternate 2`
  (berhenti sendiri), hanya di `prefers-reduced-motion: no-preference`.
- Hover foto produk: `transform: scale(1.035)` dengan `200ms ease-out`; tidak ada animasi layout.

### 5.5 Tabel gerak

| Interaksi | Durasi / easing |
| --- | --- |
| Warna, bayangan, teks mikro | `140ms var(--ease-out)` |
| Naik kartu / tombol | `180ms var(--ease-out)` |
| Tekan | `transition-duration: 0s` → langsung `--pressed` |
| Liquid default | lead `210ms var(--ease-out)`, tail `300ms cubic-bezier(.4, 0, .2, 1)` |
| Liquid nav desktop | lead `240ms`, tail `340ms` (easing sama) |
| Liquid nav mobile | lead `200ms`, tail `280ms` (easing sama) |
| Sheen cair kartu jurnal | lead `90ms var(--ease-out)`, tail `300ms var(--ease-liquid-tail)`, fade `200ms` |
| Squish nav mobile | tekan `80ms ease-out`, lepas `240ms cubic-bezier(.2, 1.6, .4, 1)` |
| Angkat ikon nav | `280ms cubic-bezier(.2, 1.8, .4, 1) 80ms` |
| Dialog masuk | `180ms ease-out` (opacity + translateY 7px) |
| Hero settle | `260ms ease-out` (opacity + translateY 3px) |
| Fade carousel hero ponsel | `280ms ease-in-out` |
| Spinner loading | `700ms linear infinite` |

- Semua transisi/animasi non-esensial dibungkus `@media (prefers-reduced-motion: no-preference)` dan
  di-override `transition: none` / `animation: none` di `prefers-reduced-motion: reduce`; kontrol
  autoplay disembunyikan saat reduce.
- Daftar properti transisi selalu eksplisit. Jangan `transition: all` / `transition-all`.
- Gerak posisi/ukuran memakai `transform`/`opacity`; jangan menganimasikan `width`, `height`,
  `padding`, atau `margin` (kasus lama dot yang menganimasikan `width` sudah diganti indikator).
- Swipe hero ponsel: ambang `dx >= 40px && dx > dy * 1.5`, hanya satu sentuhan.

### 5.6 Sheen cair kartu jurnal (Tips & resep)

Kartu `[data-page="journal"] .article` punya blob cahaya peach lembut (`::after`, `z-index: 2`, di atas foto
dan di bawah salinan teks) yang mengikuti kursor:

- `article-list.tsx` menulis posisi kursor relatif kartu ke `--liquid-x` / `--liquid-y` (angka px tanpa unit,
  hanya saat `event.pointerType !== 'touch'`). Pada `pointerenter` pertama, posisi di-commit dulu sebelum
  `data-liquid="on"` dipasang agar blob muncul di bawah kursor, bukan meluncur dari sudut.
- `::after` memetakan `--liquid-x/y` ke empat properti terdaftar `--liquid-card-lead-x/y` dan
  `--liquid-card-tail-x/y`. Lead mengejar cepat (`90ms var(--ease-out)`), tail lambat
  (`300ms var(--ease-liquid-tail)`); `translate` memakai titik tengah keduanya, sedangkan `scale`
  memanjang/menyusut dari selisih absolut lead-tail (`--liquid-card-drift`) — efek jelly yang sama
  dengan `.liquid-track` tapi 2D mengikuti kursor.
- Hanya tampil di `@media (hover: hover)` saat `[data-liquid="on"]`; `pointerType === 'touch'` diabaikan.
  `prefers-reduced-motion: reduce` menyembunyikan `::after` (`display: none`).
- Blob memakai `radial-gradient(closest-side, color-mix(... var(--peach) ...))` tanpa `filter`/glass;
  teks dan chip berada di `z-index: 3` sehingga kontras tetap dijaga.
- `aria` tidak berubah: kartu tetap satu tautan dengan nama kategori + judul + chip baca.

## 6. Anti-pola (build error)

- Border pada tombol/kartu/input; bayangan flat tunggal (`shadow-lg`) tanpa lapisan glow/shade.
- Hex/rgb literal di komponen/stylesheet selain file token.
- Tombol utama berisi oranye penuh dengan teks krem di latar terang (kontras rendah); pakai porselen
  + label `--action-ink`. `--on-accent` hanya untuk teks di atas bidang aksen.
- `backdrop-filter` di banyak kartu; glass hanya `.order-banner`.
- `transition-all`, `!important`, `outline: none` tanpa ring pengganti, `100vh` (pakai `100dvh`).
- Indikator liquid yang dianimasikan lewat `setState`/JS per frame atau lewat `width`; pakai CSS
  `@property` + `transform`. Jangan menganimasikan `--liquid-index` langsung (tidak terdaftar).
  Untuk sheen kartu, `pointermove` hanya boleh menulis variabel posisi target (`--liquid-x/y`),
  bukan menggerakkan blob langsung per frame.
- Memberi `box-shadow: var(--raised-sm)` pada item `.liquid-track` (bayangan ganda); pastikan aturan
  global hover/active dinetralkan.
- `:has` tanpa fallback di proyek yang wajib browser lama: pertahankan state dasar lewat atribut
  dan tambahkan fallback JS bila perlu.
- Bentuk organik di semua sudut/kartu teks; animasi loop tanpa henti; `scale` pada teks/body.
- Mode gelap hasil invert token light-only; atau status yang hanya dibedakan lewat warna.
- Klaim selesai tanpa menjalankan verifikasi (lihat bagian 8).

## 7. A11y & responsive floor

- Target sentuh minimal 44x44 px (di `@media (pointer: coarse)` naikkan tombol kecil ke 44 px);
  ikon-saja wajib `aria-label`; ikon dekoratif `aria-hidden`.
- Kontainer track: `role="group"` + `aria-label` (nav: `<nav aria-label="Menu utama">`), item toggle:
  `aria-pressed`, item navigasi/dot: `aria-current`. Jangan mengganti semantik dengan class.
- `:focus-visible` selalu terlihat; di nav desktop `outline-offset: -2px` agar tidak terpotong kapsul.
- Safe area: `env(safe-area-inset-top)` di mast mobile, `env(safe-area-inset-bottom)` di dock dan
  padding bawah halaman (`88px + safe-area`).
- Uji lebar 320 / 375 / 768 / 1440 px; keyboard Tab/Shift+Tab/Enter/Space/Escape; fokus kembali ke
  tombol pembuka setelah dialog tutup. Breakpoint yang dipakai: 680 px (toko mobile/pill), 760 px
  (strip order), 900/960 px (grid/tab), 961 px (layout hero desktop), 1080/1180 px (admin).
- Reduced motion dicek dengan emulasi media; tanpa itu klaim belum selesai.

## 8. Verifikasi sebelum menyatakan selesai

```powershell
cd C:\reandy\easybites-bakery
npm run typecheck
npm run build
powershell -NoProfile -File "C:/Users/eluon/.config/opencode/skills/ui-build-guardrails/scripts/audit-ui.ps1" -Path "C:\reandy\easybites-bakery"
```

- Visual dengan agent-browser: buka beranda, `/katalog`, `/tips-resep`, `/admin`, `/admin/buku-resep`
  pada 375, 768, 1440 px; cek track liquid (nav, tabs, slide switch, filter ponsel, rotator dots),
  state hover/focus/active/pressed, empty/error/loading/disabled, dan emulasi reduced motion.
- Proyek light-only: tidak ada cek dark mode; jangan mengklaim sudah diuji.
- Jika salah satu langkah tidak dijalankan, katakan terus terang.

## 9. Adaptasi ke proyek lain

- Salin blok token bagian 3, sesuaikan hue shade/glow dengan kertas proyek; pertahankan struktur
  dua lapis, alpha, dan elevasi.
- Bawa pola `.liquid-track` apa adanya (grid + `::before` + `@property` + `:has`); cukup ubah
  `--track-*` per varian, radius, dan ukuran `--step` untuk track non-1fr.
- Untuk Tailwind/MUI/styled-components: jadikan token sebagai CSS variable/theme, jangan
  menulis nilai arbitrary; jangan menambah sistem styling kedua.
- Jangan membawa warna brand EasyBites ke proyek lain tanpa diminta; yang generik adalah aturan
  elevasi, gerak, token semantik, dan disiplin state.
