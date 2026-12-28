# Infinity Castle — Portofolio Muhamad Maulana

Portofolio interaktif untuk **Muhamad Maulana**, Frontend Developer, dengan tema visual *Infinity Castle*: arsitektur kayu bertingkat, lentera hangat, kisi shoji, ruang shoji yang melayang dan berputar melawan gravitasi, serta kedalaman ruang gelap. Seluruh ornamen dan animasi digambar orisinal memakai CSS, SVG, dan Canvas 2D — tanpa gambar, frame, atau audio berhak cipta dari anime.

## Fitur

- **Latar animasi "Infinity Castle — Endless Rooms"**: kanvas Canvas 2D penuh di belakang halaman dengan loop 36 detik, kamera kastel scroll-driven (berputar, jatuh, membesar, kabut merah-tua), 5 gagak SVG scroll-driven dengan kepakan sayap, parallax pointer, kabut, bintang, bara, dan koreografi ruang yang bergeser serta terbalik.
- Navbar sticky glassmorphism, highlight section aktif, menu mobile, dan tombol Resume.
- About & Skills dalam panel kayu gelap, dengan skill bar yang beranimasi saat di-scroll.
- 4 kartu proyek dengan pratinjau UI SVG orisinal, efek tilt 3D halus, dan panel shoji yang bergeser saat hover/focus.
- Timeline pengalaman bergaya perpindahan lantai.
- Form kontak dengan validasi inline, focus management, toast notifikasi, dan fallback `mailto:` (tanpa backend).
- **Music player "Lentera di Antara Lantai"** — komposisi instrumental orisinal bergaya pentatonik Jepang yang disintesis langsung di browser dengan Web Audio API. Tidak ada file audio pihak ketiga.
- Mendukung `prefers-reduced-motion` di seluruh animasi.
- Font self-hosted (Cinzel + Plus Jakarta Sans) lewat `@fontsource`.

## Tech Stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS 4 (`@tailwindcss/vite`)
- Framer Motion
- Lucide React
- Web Audio API (musik suasana orisinal)
- Canvas 2D (latar animasi, tanpa library tambahan)

## Menjalankan Project

```bash
npm install
npm run dev
```

Script lain:

```bash
npm run build      # type-check (tsc -b) + build produksi
npm run preview    # preview hasil build
npm run lint       # oxlint
npm run typecheck  # cek TypeScript saja
```

> Jika PowerShell memblokir `npm.ps1` karena Execution Policy, gunakan `npm.cmd install`, `npm.cmd run dev`, dan seterusnya.

## Mengedit Konten

Semua konten terpusat di [`src/data/portfolio.ts`](./src/data/portfolio.ts):

| Data | Keterangan |
| --- | --- |
| `profile` | Nama, role, tagline, bio, lokasi, email, URL resume, statistik, nilai kerja |
| `socials` | Email, GitHub, LinkedIn — ganti dengan akun asli Anda |
| `skillGroups`, `extraTools` | Skill, level, deskripsi, dan tools pendukung |
| `projects` | 4 proyek dummy — ganti `liveUrl` dan `sourceUrl` dengan tautan asli |
| `experiences` | Riwayat freelance / pekerjaan |
| `navLinks`, `sectionIds` | Navigasi dan section yang dipantau untuk highlight aktif |
| `music` | Judul, catatan, dan konfigurasi musik |

### Hal yang perlu diganti sebelum publish

1. **Email & sosial media** di `socials` dan `profile.email` (saat ini memakai placeholder `halo@muhamadmaulana.dev`, GitHub, dan LinkedIn contoh).
2. **Link proyek** (`liveUrl`, `sourceUrl`) yang masih mengarah ke `example.com` / GitHub placeholder.
3. **Nama perusahaan & pencapaian** di `experiences` bila ingin memakai data nyata.
4. **Resume:** ganti [`public/resume-muhamad-maulana.pdf`](./public/resume-muhamad-maulana.pdf) dengan CV asli Anda. File saat ini adalah PDF contoh satu halaman.

## Latar Animasi Infinity Castle

Latar digambar oleh mesin Canvas 2D orisinal di [`src/components/background/`](./src/components/background):

- `scene.ts` — konstanta, easing, kualitas adaptif, dan layout responsif.
- `sprites.ts` — pelukis offscreen untuk tingkat pagoda, ruang shoji (pintu geser, jendela bundar, lantai tatami), jembatan, lentera, bulan, kabut (termasuk kabut merah-tua), dan berkas cahaya.
- `engine.ts` — timeline 36 detik, kamera scroll-driven, parallax pointer, dan loop render.
- `InfinityCastleBg.tsx` — komponen React yang memasang kanvas, gagak, veil scroll, scrim, dan grain.
- `CastleCrows.tsx` — 5 siluet gagak SVG orisinal yang terbang mengikuti scroll (2 jauh + 3 dekat).

### Scroll-Driven Castle

Posisi scroll dibaca lewat `useScroll()` Framer Motion lalu dikirim ke engine tanpa memicu re-render React. Engine menghaluskan `scrollY / tinggiViewport` dengan pelepasan eksponensial per frame:

- **Rotasi diagonal:** `rotZ` hingga ±6,4° + bank dari kecepatan scroll, ditambah kemiringan `rotY` / `rotX` dan zoom bertahap hingga 1,085×. Semua fungsi langsung dari posisi scroll, jadi otomatis berbalik saat scroll ke atas.
- **Efek jatuh menembus lorong:** menara utama naik hingga 36 unit, lantai-lantainya melebar dan miring sedikit, ruang shoji menyebar radial dari pusat menara sambil membesar dan berputar, jembatan ikut terangkat.
- **Cahaya & kabut:** glow lentera amber menguat sekitar 30%, glow dan kabut merah-tua (`#991B1B` / `#7F1D1D`) menguat mengikuti kedalaman scroll dengan denyut halus.
- Gagak berada di atas veil dan scrim tetapi di bawah konten, sehingga teks (termasuk judul dan kartu) tetap berada di atasnya. Veil gelap scroll (`opacity` 0 → 0,64) meredupkan kanvas bersama suasana; setelah Hero, gagak ikut meredup.

### Scroll-Driven Crows

- 5 siluet gagak orisinal: 2 jauh (kecil, blur statis tipis) dan 3 dekat (tajam, lebih besar, rim light amber `#F59E0B`/`#EBA44E` dan abu).
- Posisi X/Y (vw/vh), rotasi, skala, dan opacity adalah fungsi `scrollVh`; jalur mobile berbeda agar melintas di area yang terlihat dan tidak mengganggu teks.
- Sayap mengepak lewat CSS keyframe; durasi kepakan merespons kecepatan scroll (di-clamp sekitar 0,39–0,69 dtk) lewat CSS variable, dan badan gagak sedikit membelok mengikuti delta scroll.
- Saat `prefers-reduced-motion: reduce` atau tombol **Latar diam** ditekan, gagak menjadi pose statis tanpa kepakan dan tanpa transform scroll.

Koreografi satu loop:

1. **Lantai Terbuka (0–8 dtk)** — kabut terbuka, menara muncul, jendela dan lentera menyala.
2. **Ruang Bergeser (8–16 dtk)** — ruang shoji bergeser di rel, pintu membuka/menutup, jembatan bergoyang, menara samping bergeser.
3. **Gravitasi Terbalik (16–25 dtk)** — ruang utama dan ruang kecil berputar 180°, ruang lain berputar 90°, lantai menara terangkat, berkas cahaya dan bloom merah–amber menguat.
4. **Kembali ke Poros (25–36 dtk)** — semua kembali menata diri, lalu kabut menutup transisi ke loop berikutnya.

Kontrol & performa:

- Tombol **Latar aktif / Latar diam** di kiri bawah (ikon saja di mobile) untuk menjeda atau menyalakan animasi; preferensi disimpan di `localStorage` (`mm-bg-motion`).
- `prefers-reduced-motion`: latar dinyalakan sebagai poster statis (satu frame), tanpa loop. Pengguna tetap bisa menyalakannya secara eksplisit lewat tombol.
- Tier kualitas otomatis: **high** (desktop), **medium** (tablet), **low** (mobile), dengan batas DPR, jumlah ruang/partikel/berkas yang berbeda, serta downgrade otomatis jika render melambat.
- Loop berhenti saat tab tidak terlihat, melambat setelah pengguna melewati Hero, dan veil DOM meredupkan latar agar teks section tetap nyaman dibaca.
- Semua animasi scroll memakai transform/opacity; blur hanya statis pada dua gagak jauh dan tidak dianimasikan.
- Tidak ada gambar atau video eksternal; seluruh animasi adalah kode orisinal.

## Musik

Secara default `music.src` bernilai `null`, sehingga player memakai mesin sintesis di [`src/audio/ambientSynth.ts`](./src/audio/ambientSynth.ts):

- 16 bar, ±62 detik per loop, tangga nada Hirajoshi (D–E–F–A–Bb).
- Lapisan koto-like pluck, pad, bass, lonceng, dan "angin" brown noise dengan reverb impulse buatan.
- Tidak ada autoplay: musik baru berbunyi setelah pengguna menekan tombol play.
- Volume dan status mute disimpan di `localStorage`; musik dijeda otomatis saat tab tidak terlihat.
- Player desktop berupa pil ringkas di kanan bawah yang bisa diperluas; di mobile berupa tombol bulat yang membuka panel.

Jika Anda memiliki **file lagu berlisensi** (misalnya lagu resmi yang Anda punya hak pakainya), letakkan di `public/audio/` lalu ubah:

```ts
export const music: MusicConfig = {
  enabled: true,
  src: '/audio/nama-file.mp3',
  title: 'Judul Lagu',
  subtitle: 'Artis / sumber',
  note: 'Sertakan kredit dan lisensi di sini.',
}
```

Player akan otomatis beralih memakai elemen `<audio>` untuk file tersebut. Pastikan Anda memang memiliki izin untuk mempublikasikannya.

## Struktur Folder

```text
src/
├─ assets/               # SVG orisinal: lantern, noise
├─ audio/ambientSynth.ts # Mesin musik Web Audio API
├─ components/
│  ├─ background/        # InfinityCastleBg, CastleCrows, engine, sprites, scene
│  ├─ layout/            # Background, Navbar, Footer
│  ├─ sections/          # Hero, About, Skills, Projects, Experience, Contact
│  └─ ui/                # MonogramCrest, ProjectArtwork, MusicPlayer, Toast, dll.
├─ data/portfolio.ts     # Semua konten portofolio
├─ hooks/                # useActiveSection, useAmbientMusic
├─ utils/motion.ts       # Easing shoji [0.22, 1, 0.36, 1]
├─ App.tsx
├─ index.css             # Tailwind theme, utilitas shoji/wood-panel, reduced motion
└─ main.tsx
public/
├─ favicon.svg
└─ resume-muhamad-maulana.pdf
```

## Aksesibilitas & Performa

- Struktur semantik (`header`, `main`, `section`, `nav`, `footer`), skip link ke konten utama.
- Fokus keyboard terlihat, `aria-current` pada navigasi aktif, `aria-expanded` pada menu/player, error form terhubung lewat `aria-describedby`.
- `prefers-reduced-motion` menampilkan poster latar statis dan mematikan parallax, tilt, float, flicker, equalizer, serta smooth scroll. Tombol **Aktifkan animasi latar** tetap memberi opsi eksplisit bagi pengguna yang menginginkannya.
- Latar animasi berhenti saat tab tersembunyi, memakai sprite offscreen (tanpa blur/shadow per frame), dibatasi DPR-nya, dan menurunkan kualitas otomatis bila frame melambat.
- Animasi DOM memakai `transform`/`opacity`; tidak ada gambar bitmap atau video berat.
- Vendor dipecah menjadi chunk terpisah (`react-vendor`, `motion-vendor`, `icons-vendor`) lewat konfigurasi `rolldownOptions.output.codeSplitting` di `vite.config.ts`.

## Catatan Form Kontak

Form memvalidasi input di sisi klien lalu membuka aplikasi email pengguna dengan subjek dan isi yang sudah terisi (`mailto:`). Tidak ada data yang dikirim atau disimpan di server. Jika ingin pengiriman langsung dari website, integrasikan dengan layanan seperti Formspree/Resend atau backend Anda sendiri di `src/components/sections/Contact.tsx`.
