# Infinity Castle — Portofolio Muhamad Maulana

Portofolio interaktif untuk **Muhamad Maulana**, Frontend Developer, dengan tema visual *Infinity Castle*: arsitektur kayu bertingkat, lentera hangat, kisi shoji, dan kedalaman ruang gelap. Seluruh ornamen digambar orisinal memakai CSS dan SVG — tanpa gambar atau aset berhak cipta.

## Fitur

- Hero dengan ilustrasi istana SVG orisinal, parallax scroll, dan respons pointer halus (tanpa 3D berat).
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
│  ├─ layout/            # Background, Navbar, Footer
│  ├─ sections/          # Hero, About, Skills, Projects, Experience, Contact
│  └─ ui/                # CastleScene, ProjectArtwork, MusicPlayer, Toast, dll.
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
- `prefers-reduced-motion` mematikan parallax, tilt, float, flicker, equalizer, dan smooth scroll.
- Animasi memakai `transform`/`opacity`; tidak ada gambar bitmap berat.
- Vendor dipecah menjadi chunk terpisah (`react-vendor`, `motion-vendor`, `icons-vendor`) lewat konfigurasi `rolldownOptions.output.codeSplitting` di `vite.config.ts`.

## Catatan Form Kontak

Form memvalidasi input di sisi klien lalu membuka aplikasi email pengguna dengan subjek dan isi yang sudah terisi (`mailto:`). Tidak ada data yang dikirim atau disimpan di server. Jika ingin pengiriman langsung dari website, integrasikan dengan layanan seperti Formspree/Resend atau backend Anda sendiri di `src/components/sections/Contact.tsx`.
