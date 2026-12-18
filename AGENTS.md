<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Gaya UI — Neumorphism & Liquid Effect

Rujukan lengkap: `docs/neumorphism-liquid-rules.md` (skill global: `neumorphism-liquid-effect`). Sumber kebenaran tetap `src/styles/tokens.css`, `src/styles/base.css`, dan `src/styles/store.css`.

- Semua warna, radius, bayangan, dan easing berasal dari `src/styles/tokens.css`; jangan menulis hex/rgb literal di komponen atau stylesheet lain.
- Light-only porselen: kedalaman dari `--raised*` (permukaan), `--pressed*` (kontrol terisi, input, latar track), dan `--pressed` untuk `:active`. Jangan memberi `border` pada tombol, kartu, atau input; garis hanya untuk pemisah struktural.
- Satu aksen oranye untuk label/ikon/focus/indikator. Tombol utama tetap porselen dengan label `--action-ink`, bukan bidang oranye penuh. Satu-satunya permukaan glass adalah `.order-banner`.
- Hover hanya di `@media (hover: hover)` (naik satu tingkat); `:active` langsung `--pressed` dengan `transition-duration: 0s`; `:focus-visible` memakai ring `3px solid var(--accent-ink)` offset 3px. Transisi selalu eksplisit: tanpa `transition: all`, tanpa `!important`.
- Liquid effect = `.liquid-track`: indikator `::before` digerakkan `@property --liquid-lead` / `--liquid-tail` pada dua kecepatan berbeda sehingga memanjang lalu menyusut; item track tidak punya bayangan sendiri. Indeks aktif berasal dari `aria-current` / `aria-pressed` lewat `:has`. Dock mobile menambah state antisipatif `data-pressed` / `data-pending` (`useLinkStatus`) dengan spring dan squish.
- Bentuk organik hanya satu sudut foto (`70% 60%`, `70% 38%`) plus `dough-fold` terbatas (`3s ease-in-out alternate 2`), semuanya di dalam `prefers-reduced-motion: no-preference`; setiap gerak wajib punya jalur reduced-motion.
- Semua state wajib ada (loading, kosong, error, partial, disabled) dan a11y floor: target sentuh 44px, label/`aria-label`, status tidak hanya warna, safe-area, operabilitas keyboard.
- Verifikasi: `npm run typecheck`, `npm run build`, audit UI (`ui-build-guardrails/scripts/audit-ui.ps1`), dan cek visual 375/768/1440 px plus reduced motion. Jangan mengklaim lulus bila tidak dijalankan.
