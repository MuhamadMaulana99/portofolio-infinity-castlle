/**
 * Semua konten portofolio ada di file ini.
 * Ubah teks, tautan, tech stack, atau data proyek di sini tanpa menyentuh komponen.
 */

export interface NavLink {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
  handle: string
  icon: 'github' | 'linkedin' | 'mail'
}

export interface ProfileStat {
  value: string
  label: string
  detail: string
}

export interface ProfileValue {
  icon: 'gauge' | 'accessibility' | 'sparkles'
  title: string
  description: string
}

export interface Profile {
  name: string
  shortName: string
  initials: string
  role: string
  tagline: string
  availability: string
  location: string
  email: string
  resumeUrl: string
  bio: string[]
  stats: ProfileStat[]
  values: ProfileValue[]
}

export interface MusicConfig {
  enabled: boolean
  /**
   * Biarkan null untuk memakai komposisi orisinal yang disintesis langsung
   * di browser lewat Web Audio API (tanpa file audio & tanpa isu hak cipta).
   * Jika punya file lagu berlisensi, letakkan di public/audio/ lalu isi
   * dengan path seperti "/audio/lagu-anda.mp3".
   */
  src: string | null
  title: string
  subtitle: string
  note: string
}

export type SkillIcon = 'layers' | 'cpu' | 'gauge'

export interface Skill {
  name: string
  level: number
  description: string
}

export interface SkillGroup {
  id: string
  icon: SkillIcon
  title: string
  subtitle: string
  skills: Skill[]
}

export type PreviewKind = 'commerce' | 'dashboard' | 'notes' | 'travel'

export interface Project {
  id: string
  title: string
  tagline: string
  description: string
  year: string
  role: string
  /** Ganti dua URL di bawah dengan tautan demo dan repository asli milikmu. */
  liveUrl: string
  sourceUrl: string
  highlights: string[]
  tech: string[]
  preview: PreviewKind
  accent: 'amber' | 'crimson' | 'mint'
}

export interface Experience {
  id: string
  floor: string
  period: string
  role: string
  company: string
  location: string
  type: string
  summary: string
  achievements: string[]
  tech: string[]
  current?: boolean
}

export const navLinks: NavLink[] = [
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

/** ID section yang dipantau untuk highlight link navigasi. */
export const sectionIds = ['about', 'skills', 'projects', 'experience', 'contact']

export const profile: Profile = {
  name: 'Muhamad Maulana',
  shortName: 'Maulana',
  initials: 'MM',
  role: 'Frontend Developer',
  tagline:
    'Membangun antarmuka yang terasa hidup — cepat, aksesibel, dan presisi di setiap detail.',
  availability: 'Terbuka untuk proyek freelance & kolaborasi',
  location: 'Indonesia · Remote',
  email: 'halo@muhamadmaulana.dev',
  // Ganti file public/resume-muhamad-maulana.pdf dengan CV asli Anda.
  resumeUrl: '/resume-muhamad-maulana.pdf',
  bio: [
    'Saya Muhamad Maulana, frontend developer yang berfokus mengubah desain dan kebutuhan bisnis menjadi antarmuka yang cepat, aksesibel, dan menyenangkan digunakan.',
    'Dalam tiga tahun terakhir saya membantu tim produk dan klien freelance membangun landing page, dashboard, hingga toko online. Saya percaya pengalaman terbaik lahir dari detail kecil: ritme animasi yang pas, hierarki visual yang jelas, dan kode yang mudah dirawat.',
  ],
  stats: [
    {
      value: '3+',
      label: 'Tahun pengalaman',
      detail: 'Membangun antarmuka produksi untuk produk nyata.',
    },
    {
      value: '20+',
      label: 'Proyek selesai',
      detail: 'Dari landing page hingga dashboard dan storefront.',
    },
    {
      value: '95+',
      label: 'Rata-rata skor Lighthouse',
      detail: 'Performa dan aksesibilitas dijaga sejak awal.',
    },
  ],
  values: [
    {
      icon: 'gauge',
      title: 'Performa tanpa kompromi',
      description:
        'Bundle ramping, animasi berbasis transform, dan Core Web Vitals yang tetap sehat di perangkat sederhana.',
    },
    {
      icon: 'accessibility',
      title: 'Aksesibel sejak awal',
      description:
        'Struktur semantik, kontras terjaga, navigasi keyboard, dan dukungan reduced motion bukan tambahan belakangan.',
    },
    {
      icon: 'sparkles',
      title: 'Detail yang terasa',
      description:
        'Micro-interaction, ritme gerak, dan konsistensi visual yang membuat produk terasa mahal tanpa berlebihan.',
    },
  ],
}

export const socials: SocialLink[] = [
  {
    label: 'Email',
    href: 'mailto:halo@muhamadmaulana.dev',
    handle: 'halo@muhamadmaulana.dev',
    icon: 'mail',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/muhamadmaulana',
    handle: '@muhamadmaulana',
    icon: 'github',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/muhamadmaulana',
    handle: 'Muhamad Maulana',
    icon: 'linkedin',
  },
]

export const music: MusicConfig = {
  enabled: true,
  src: null,
  title: 'Lentera di Antara Lantai',
  subtitle: 'Komposisi orisinal · Web Audio',
  note: 'Musik suasana orisinal terinspirasi Infinity Castle, disintesis langsung di browser.',
}

export const skillGroups: SkillGroup[] = [
  {
    id: 'fondasi',
    icon: 'layers',
    title: 'Fondasi Web',
    subtitle: 'Struktur, gaya, dan logika dasar yang rapi di setiap ukuran layar.',
    skills: [
      {
        name: 'HTML',
        level: 95,
        description: 'Semantik, struktur dokumen, dan SEO dasar.',
      },
      {
        name: 'CSS / Tailwind',
        level: 93,
        description: 'Layout responsif, design token, dan animasi ringan.',
      },
      {
        name: 'JavaScript',
        level: 90,
        description: 'ES6+, DOM, async, dan pola modular.',
      },
    ],
  },
  {
    id: 'framework',
    icon: 'cpu',
    title: 'Framework Modern',
    subtitle: 'Membangun antarmuka kompleks yang terukur dan mudah dirawat.',
    skills: [
      {
        name: 'React / Next.js',
        level: 90,
        description: 'Komponen, hooks, routing, dan rendering strategis.',
      },
      {
        name: 'TypeScript',
        level: 87,
        description: 'Tipe ketat, generics, dan kontrak data yang jelas.',
      },
    ],
  },
  {
    id: 'tooling',
    icon: 'gauge',
    title: 'Tooling & Performa',
    subtitle: 'Alur kerja kolaboratif dan aplikasi yang tetap cepat di jaringan nyata.',
    skills: [
      {
        name: 'Git',
        level: 88,
        description: 'Branching, code review, dan riwayat commit yang bersih.',
      },
      {
        name: 'Web Performance',
        level: 85,
        description: 'Core Web Vitals, code splitting, dan optimasi aset.',
      },
    ],
  },
]

export const extraTools: string[] = [
  'Vite',
  'Framer Motion',
  'REST API',
  'Zustand',
  'Vitest',
  'Figma',
  'WCAG 2.1',
  'Core Web Vitals',
]

export const projects: Project[] = [
  {
    id: 'kaze-commerce',
    title: 'Kaze Commerce',
    tagline: 'E-Commerce · Storefront Kopi',
    description:
      'Storefront kopi specialty dengan katalog cepat, filter berdasarkan profil rasa, dan alur keranjang tiga langkah yang mulus di mobile maupun desktop.',
    year: '2025',
    role: 'Frontend Developer',
    liveUrl: 'https://example.com/kaze-commerce',
    sourceUrl: 'https://github.com/muhamadmaulana/kaze-commerce',
    highlights: [
      'Skor Lighthouse 98 di mobile',
      'Filter rasa tanpa reload',
      'Keranjang tersimpan di localStorage',
    ],
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Framer Motion'],
    preview: 'commerce',
    accent: 'amber',
  },
  {
    id: 'sumi-dashboard',
    title: 'Sumi Dashboard',
    tagline: 'Dashboard · Product Analytics',
    description:
      'Dashboard analitik untuk tim produk: metrik retensi dan pendapatan divisualisasikan secara real-time dengan tabel yang tetap nyaman dibaca di layar kecil.',
    year: '2025',
    role: 'Frontend Developer',
    liveUrl: 'https://example.com/sumi-dashboard',
    sourceUrl: 'https://github.com/muhamadmaulana/sumi-dashboard',
    highlights: [
      'Grafik interaktif dengan Recharts',
      'Tabel virtualized untuk 10k+ baris',
      'Mode terang & gelap tersimpan',
    ],
    tech: ['React', 'TypeScript', 'Tailwind CSS', 'Recharts', 'TanStack Query'],
    preview: 'dashboard',
    accent: 'mint',
  },
  {
    id: 'hikari-notes',
    title: 'Hikari Notes',
    tagline: 'Web App · Produktivitas',
    description:
      'Aplikasi catatan PWA yang tetap bisa dipakai offline. Pencarian instan, tag warna, dan editor markdown ringan membantu pengguna menangkap ide tanpa hambatan.',
    year: '2024',
    role: 'Frontend Developer',
    liveUrl: 'https://example.com/hikari-notes',
    sourceUrl: 'https://github.com/muhamadmaulana/hikari-notes',
    highlights: [
      'Dapat diinstal & dipakai offline (PWA)',
      'Pencarian instan di ratusan catatan',
      'Autosave ke IndexedDB',
    ],
    tech: ['React', 'Vite', 'TypeScript', 'IndexedDB', 'PWA'],
    preview: 'notes',
    accent: 'mint',
  },
  {
    id: 'machi-travel',
    title: 'Machi Travel',
    tagline: 'Web App · Travel Discovery',
    description:
      'Platform eksplorasi destinasi Jepang dengan galeri imersif, pencarian rute berbasis peta, dan alur pemesanan yang jelas dari inspirasi sampai itinerary.',
    year: '2024',
    role: 'Frontend Developer',
    liveUrl: 'https://example.com/machi-travel',
    sourceUrl: 'https://github.com/muhamadmaulana/machi-travel',
    highlights: [
      'Pencarian rute berbasis peta',
      'Galeri imersif dengan animasi ringan',
      'Alur booking empat langkah',
    ],
    tech: ['Next.js', 'Tailwind CSS', 'Framer Motion', 'Mapbox GL', 'Stripe'],
    preview: 'travel',
    accent: 'crimson',
  },
]

export const experiences: Experience[] = [
  {
    id: 'freelance',
    floor: '04',
    period: '2024 — Sekarang',
    role: 'Freelance Frontend Developer',
    company: 'Independen',
    location: 'Remote · Indonesia',
    type: 'Freelance',
    current: true,
    summary:
      'Bekerja langsung dengan founder dan tim kecil untuk merancang serta membangun antarmuka produk digital dari nol.',
    achievements: [
      'Merancang dan mengirim 12+ landing page, dashboard, dan storefront untuk klien UMKM hingga startup.',
      'Menyusun design system modular berbasis React dan Tailwind CSS yang mempercepat pengembangan fitur baru hingga 35%.',
      'Berkolaborasi dengan desainer untuk menjaga konsistensi visual, aksesibilitas, dan performa di setiap rilis.',
    ],
    tech: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
  },
  {
    id: 'studio',
    floor: '03',
    period: '2022 — 2024',
    role: 'Frontend Developer',
    company: 'Studio Digital Nusantara',
    location: 'Jakarta · Hybrid',
    type: 'Full-time',
    summary:
      'Mengembangkan fitur untuk platform SaaS dan aplikasi klien dengan fokus pada kualitas antarmuka serta kecepatan rilis.',
    achievements: [
      'Membangun ulang dashboard klien dengan React dan TypeScript, memangkas waktu muat awal dari 4,2 detik menjadi 1,6 detik.',
      'Menambahkan 40+ komponen UI terdokumentasi yang dipakai lintas tiga tim produk.',
      'Bekerja dalam sprint dua minggu bersama product manager, desainer, dan backend engineer.',
    ],
    tech: ['React', 'TypeScript', 'REST API', 'Tailwind CSS', 'Git'],
  },
  {
    id: 'karya-digital',
    floor: '02',
    period: '2021 — 2022',
    role: 'Junior Frontend Developer',
    company: 'PT Karya Digital',
    location: 'Bandung · On-site',
    type: 'Full-time',
    summary:
      'Menerjemahkan mockup menjadi halaman web responsif dan mulai mendalami performa serta aksesibilitas.',
    achievements: [
      'Mengubah 25+ desain menjadi antarmuka responsif yang konsisten di mobile, tablet, dan desktop.',
      'Mengoptimalkan gambar, font, dan bundle untuk meningkatkan skor performa rata-rata dari 68 menjadi 91.',
      'Menulis dokumentasi komponen dan membantu proses code review developer junior.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'Tailwind CSS', 'Vite'],
  },
  {
    id: 'proyek-mandiri',
    floor: '01',
    period: '2020 — 2021',
    role: 'Freelance Web Developer',
    company: 'Proyek Mandiri',
    location: 'Remote',
    type: 'Freelance',
    summary:
      'Titik awal perjalanan: membangun landing page dan website profil usaha kecil sambil belajar praktik frontend modern.',
    achievements: [
      'Menyelesaikan 8 proyek landing page untuk bisnis lokal dengan komunikasi langsung ke pemilik usaha.',
      'Belajar React, Git, dan dasar animasi web melalui proyek nyata.',
      'Membangun kebiasaan menulis kode yang rapi dan terstruktur.',
    ],
    tech: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
  },
]
