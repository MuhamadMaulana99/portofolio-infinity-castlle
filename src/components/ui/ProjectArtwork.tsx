import type { PreviewKind } from '../../data/portfolio'

const SANS = "'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif"
const DISPLAY = "Cinzel, Georgia, serif"

interface ArtworkProps {
  kind: PreviewKind
  className?: string
}

/**
 * Pratinjau proyek berupa mockup UI vektor orisinal (bukan screenshot).
 * Warna dan komposisi mengikuti palet Infinity Castle.
 */
export function ProjectArtwork({ kind, className = '' }: ArtworkProps) {
  return (
    <svg
      viewBox="0 0 640 400"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'commerce' ? <CommerceArt /> : null}
      {kind === 'dashboard' ? <DashboardArt /> : null}
      {kind === 'notes' ? <NotesArt /> : null}
      {kind === 'travel' ? <TravelArt /> : null}
    </svg>
  )
}

function BrowserBar({ url, urlWidth }: { url: string; urlWidth: number }) {
  const urlX = 320 - urlWidth / 2
  return (
    <g>
      <rect x="0" y="0" width="640" height="36" fill="#100b15" />
      <line x1="0" y1="36" x2="640" y2="36" stroke="rgba(245,242,235,0.08)" />
      <circle cx="20" cy="18" r="4" fill="#a63d40" opacity="0.9" />
      <circle cx="34" cy="18" r="4" fill="#eba44e" opacity="0.9" />
      <circle cx="48" cy="18" r="4" fill="#6ee7b7" opacity="0.75" />
      <rect
        x={urlX}
        y="10"
        width={urlWidth}
        height="16"
        rx="8"
        fill="#1a131d"
        stroke="rgba(245,242,235,0.07)"
      />
      <circle cx={urlX + 12} cy="18" r="2.4" fill="#6ee7b7" opacity="0.8" />
      <text x={urlX + 20} y="21" fontSize="8.5" fill="#b8afa7" fontFamily={SANS}>
        {url}
      </text>
      <circle cx="612" cy="18" r="2" fill="#b8afa7" opacity="0.5" />
      <circle cx="620" cy="18" r="2" fill="#b8afa7" opacity="0.5" />
      <circle cx="628" cy="18" r="2" fill="#b8afa7" opacity="0.5" />
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Kaze Commerce                                                    */
/* ------------------------------------------------------------------ */
function CommerceArt() {
  return (
    <>
      <defs>
        <linearGradient id="kaze-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#241512" />
          <stop offset="55%" stopColor="#150e10" />
          <stop offset="100%" stopColor="#0c0810" />
        </linearGradient>
        <radialGradient id="kaze-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.36" />
          <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kaze-button" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3bd72" />
          <stop offset="100%" stopColor="#d99b52" />
        </linearGradient>
        <linearGradient id="kaze-label" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2d1a1b" />
          <stop offset="100%" stopColor="#171015" />
        </linearGradient>
      </defs>

      <rect width="640" height="400" fill="url(#kaze-bg)" />
      <circle cx="500" cy="214" r="190" fill="url(#kaze-glow)" />
      <path
        d="M 0 332 C 120 300 210 348 320 326 C 430 304 520 336 640 300 L 640 400 L 0 400 Z"
        fill="rgba(9,7,13,0.55)"
      />
      <BrowserBar url="kaze-commerce.id" urlWidth={188} />

      {/* Nav toko */}
      <text x="56" y="64" fontSize="13" fontWeight={700} letterSpacing="3" fill="#f5f2eb" fontFamily={DISPLAY}>
        KAZE
      </text>
      <circle cx="112" cy="59" r="3" fill="#eba44e" />
      <g fontSize="8.5" fill="#b8afa7" fontFamily={SANS}>
        <text x="258" y="63">Katalog</text>
        <text x="308" y="63">Cerita</text>
        <text x="352" y="63">Langganan</text>
      </g>
      <circle cx="448" cy="59" r="3" fill="#eba44e" />
      <text x="456" y="62" fontSize="8.5" fill="#f5f2eb" fontFamily={SANS} fontWeight={600}>
        2
      </text>

      {/* Headline */}
      <text x="56" y="142" fontSize="34" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        Kopi yang
      </text>
      <text x="56" y="180" fontSize="34" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        menemukan
      </text>
      <text x="56" y="218" fontSize="34" fontWeight={600} fill="#eba44e" fontFamily={DISPLAY}>
        ritmenya.
      </text>
      <text x="56" y="243" fontSize="9.5" fill="#b8afa7" fontFamily={SANS}>
        Biji pilihan dari dataran tinggi, disangrai dalam batch
      </text>
      <text x="56" y="256" fontSize="9.5" fill="#b8afa7" fontFamily={SANS}>
        kecil dan dikirim segar setiap pekan ke pintu rumahmu.
      </text>

      <rect x="56" y="278" width="122" height="32" rx="16" fill="url(#kaze-button)" />
      <text x="112" y="298" textAnchor="middle" fontSize="9.5" fontWeight={700} fill="#1a1110" fontFamily={SANS}>
        Belanja sekarang
      </text>
      <text x="192" y="298" fontSize="9.5" fill="#f5f2eb" fontFamily={SANS}>
        Lihat menu →
      </text>

      {/* Kartu produk belakang */}
      <g transform="rotate(6 566 218)">
        <rect x="536" y="118" width="78" height="186" rx="12" fill="#2a1919" stroke="rgba(235,164,78,0.25)" />
        <rect x="550" y="134" width="50" height="62" rx="8" fill="#3a2020" />
        <circle cx="575" cy="165" r="15" fill="none" stroke="#eba44e" strokeWidth="1.4" opacity="0.6" />
        <circle cx="575" cy="165" r="5" fill="#eba44e" opacity="0.8" />
        <rect x="552" y="212" width="46" height="5" rx="2.5" fill="#f5f2eb" opacity="0.4" />
        <rect x="552" y="224" width="30" height="4" rx="2" fill="#f5f2eb" opacity="0.2" />
        <text x="552" y="286" fontSize="10" fontWeight={600} fill="#eba44e" fontFamily={SANS}>
          $24
        </text>
      </g>

      {/* Kantong kopi utama */}
      <g transform="rotate(-4 456 186)">
        <rect x="388" y="82" width="136" height="206" rx="14" fill="#f1e8d9" />
        <rect x="388" y="82" width="136" height="206" rx="14" fill="none" stroke="rgba(255,255,255,0.35)" />
        <path d="M 388 100 H 524" stroke="rgba(35,21,23,0.18)" strokeWidth="1" />
        <path d="M 412 82 V 100 M 500 82 V 100" stroke="rgba(35,21,23,0.16)" strokeWidth="1.2" />
        <rect x="408" y="112" width="96" height="104" rx="10" fill="url(#kaze-label)" />
        <circle cx="456" cy="152" r="22" fill="none" stroke="#eba44e" strokeWidth="1.5" opacity="0.85" />
        <circle cx="456" cy="152" r="11" fill="#eba44e" />
        <g stroke="#eba44e" strokeWidth="1.4" strokeLinecap="round" opacity="0.85">
          <line x1="456" y1="122" x2="456" y2="130" />
          <line x1="456" y1="174" x2="456" y2="182" />
          <line x1="426" y1="152" x2="434" y2="152" />
          <line x1="478" y1="152" x2="486" y2="152" />
          <line x1="435" y1="131" x2="441" y2="137" />
          <line x1="471" y1="167" x2="477" y2="173" />
          <line x1="477" y1="131" x2="471" y2="137" />
          <line x1="441" y1="167" x2="435" y2="173" />
        </g>
        <text
          x="456"
          y="197"
          textAnchor="middle"
          fontSize="8"
          fontWeight={700}
          letterSpacing="2.4"
          fill="#f5f2eb"
          fontFamily={DISPLAY}
        >
          KAZE
        </text>
        <text x="408" y="236" fontSize="10.5" fontWeight={700} fill="#231517" fontFamily={SANS}>
          Gunung Pralina
        </text>
        <text x="408" y="250" fontSize="8" fill="rgba(35,21,23,0.62)" fontFamily={SANS}>
          Dark roast · 250g
        </text>
        <g fill="#eba44e">
          <circle cx="410" cy="266" r="2" />
          <circle cx="417" cy="266" r="2" opacity="0.7" />
          <circle cx="424" cy="266" r="2" opacity="0.45" />
          <circle cx="431" cy="266" r="2" opacity="0.25" />
        </g>
        <text
          x="488"
          y="270"
          textAnchor="end"
          fontSize="17"
          fontWeight={600}
          fill="#231517"
          fontFamily={DISPLAY}
        >
          $18
        </text>
      </g>

      {/* Label harga melayang & biji kopi */}
      <rect x="346" y="268" width="82" height="26" rx="13" fill="#0c0810" stroke="rgba(235,164,78,0.4)" />
      <circle cx="360" cy="281" r="3" fill="#eba44e" />
      <text x="368" y="284" fontSize="8.5" fontWeight={600} fill="#f5f2eb" fontFamily={SANS}>
        Roasted fresh
      </text>
      <g fill="#6b4028" stroke="#b67a45" strokeWidth="0.7">
        <ellipse cx="560" cy="328" rx="8" ry="5" transform="rotate(-28 560 328)" />
        <ellipse cx="592" cy="344" rx="7" ry="4.4" transform="rotate(18 592 344)" />
        <ellipse cx="618" cy="320" rx="6" ry="3.8" transform="rotate(-40 618 320)" />
      </g>
      <g stroke="#2a1810" strokeWidth="0.8" fill="none">
        <path d="M 553 332 Q 560 328 567 324" />
        <path d="M 586 342 Q 592 344 598 346" />
        <path d="M 613 323 Q 618 320 623 317" />
      </g>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Sumi Dashboard                                                   */
/* ------------------------------------------------------------------ */
function DashboardArt() {
  return (
    <>
      <defs>
        <linearGradient id="sumi-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="sumi-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#d99b52" />
          <stop offset="100%" stopColor="#f3c37e" />
        </linearGradient>
      </defs>

      <rect width="640" height="400" fill="#0c0d13" />
      <rect x="0" y="36" width="86" height="364" fill="#101019" />
      <line x1="86" y1="36" x2="86" y2="400" stroke="rgba(245,242,235,0.07)" />
      <BrowserBar url="app.sumi.id/overview" urlWidth={180} />

      {/* Sidebar */}
      <rect x="27" y="56" width="32" height="32" rx="10" fill="#eba44e" />
      <text x="43" y="78" textAnchor="middle" fontSize="17" fontWeight={700} fill="#171015" fontFamily={DISPLAY}>
        S
      </text>
      <g>
        <rect x="17" y="110" width="52" height="28" rx="9" fill="rgba(235,164,78,0.14)" />
        <rect x="27" y="119" width="12" height="10" rx="3" fill="#eba44e" />
        <rect x="45" y="121" width="16" height="6" rx="3" fill="#eba44e" opacity="0.8" />
        {[154, 184, 214, 244].map((y) => (
          <g key={y}>
            <rect x="27" y={y} width="12" height="10" rx="3" fill="rgba(245,242,235,0.24)" />
            <rect x="45" y={y + 2} width="16" height="6" rx="3" fill="rgba(245,242,235,0.16)" />
          </g>
        ))}
      </g>
      <circle cx="43" cy="368" r="12" fill="#2a1c22" stroke="rgba(235,164,78,0.4)" />
      <text x="43" y="372" textAnchor="middle" fontSize="8" fontWeight={700} fill="#eba44e" fontFamily={SANS}>
        MM
      </text>

      {/* Header */}
      <text x="110" y="68" fontSize="17" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        Overview
      </text>
      <text x="110" y="84" fontSize="8.5" fill="#b8afa7" fontFamily={SANS}>
        Ringkasan performa produk · 1–30 Juni
      </text>
      <rect x="494" y="52" width="94" height="24" rx="12" fill="#14151f" stroke="rgba(245,242,235,0.1)" />
      <text x="541" y="67" textAnchor="middle" fontSize="8.5" fill="#f5f2eb" fontFamily={SANS}>
        Juni 2026 ▾
      </text>
      <circle cx="610" cy="64" r="11" fill="#eba44e" />
      <text x="610" y="67.5" textAnchor="middle" fontSize="7.5" fontWeight={700} fill="#171015" fontFamily={SANS}>
        MM
      </text>

      {/* KPI cards */}
      {[
        { x: 110, label: 'PENGUNJUNG', value: '84.2K', delta: '+12,4%', good: true },
        { x: 282, label: 'KONVERSI', value: '3,84%', delta: '+0,6%', good: true },
        { x: 454, label: 'CHURN', value: '1,2%', delta: '−0,3%', good: true },
      ].map((card) => (
        <g key={card.x}>
          <rect x={card.x} y="102" width="160" height="64" rx="11" fill="#13141d" stroke="rgba(245,242,235,0.07)" />
          <text x={card.x + 14} y="120" fontSize="7.2" fontWeight={600} letterSpacing="1.2" fill="#b8afa7" fontFamily={SANS}>
            {card.label}
          </text>
          <text x={card.x + 14} y="146" fontSize="20" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
            {card.value}
          </text>
          <rect x={card.x + 98} y="131" width="50" height="17" rx="8.5" fill="rgba(110,231,183,0.1)" />
          <text x={card.x + 123} y="142.5" textAnchor="middle" fontSize="7.5" fontWeight={600} fill="#6ee7b7" fontFamily={SANS}>
            {card.delta}
          </text>
        </g>
      ))}

      {/* Chart card */}
      <rect x="110" y="180" width="322" height="202" rx="12" fill="#13141d" stroke="rgba(245,242,235,0.07)" />
      <text x="126" y="202" fontSize="11" fontWeight={600} fill="#f5f2eb" fontFamily={SANS}>
        Pendapatan
      </text>
      <text x="126" y="215" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
        Juni 2026 · IDR
      </text>
      <circle cx="350" cy="201" r="3" fill="#eba44e" />
      <text x="357" y="204" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
        Tahun ini
      </text>
      <circle cx="400" cy="201" r="3" fill="#6ee7b7" />
      <text x="407" y="204" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
        2025
      </text>

      <g stroke="rgba(245,242,235,0.07)" strokeWidth="1">
        <line x1="126" y1="244" x2="416" y2="244" />
        <line x1="126" y1="278" x2="416" y2="278" />
        <line x1="126" y1="312" x2="416" y2="312" />
        <line x1="126" y1="346" x2="416" y2="346" />
      </g>
      <g fontSize="7" fill="#7c7480" fontFamily={SANS} textAnchor="end">
        <text x="120" y="247">12jt</text>
        <text x="120" y="281">8jt</text>
        <text x="120" y="315">4jt</text>
        <text x="120" y="349">0</text>
      </g>

      <path
        d="M 128 314 C 150 300 160 304 178 288 C 196 272 208 282 228 264 C 246 248 260 262 280 240 C 298 222 312 236 332 214 C 350 196 366 208 384 188 C 398 174 408 180 416 170 L 416 346 L 128 346 Z"
        fill="url(#sumi-area)"
      />
      <path
        d="M 128 314 C 150 300 160 304 178 288 C 196 272 208 282 228 264 C 246 248 260 262 280 240 C 298 222 312 236 332 214 C 350 196 366 208 384 188 C 398 174 408 180 416 170"
        fill="none"
        stroke="url(#sumi-line)"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M 128 328 C 158 320 176 324 204 310 C 234 296 252 304 282 288 C 312 274 334 278 364 262 C 388 250 402 256 416 240"
        fill="none"
        stroke="#6ee7b7"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        opacity="0.65"
      />
      <line x1="332" y1="214" x2="332" y2="346" stroke="rgba(235,164,78,0.2)" strokeDasharray="3 4" />
      <circle cx="332" cy="214" r="4.2" fill="#0c0d13" stroke="#eba44e" strokeWidth="2" />
      <rect x="296" y="178" width="72" height="24" rx="7" fill="#0b0c12" stroke="rgba(235,164,78,0.45)" />
      <text x="332" y="193.5" textAnchor="middle" fontSize="8.5" fontWeight={600} fill="#eba44e" fontFamily={SANS}>
        Rp 8,4 jt
      </text>
      <g fontSize="7.2" fill="#7c7480" fontFamily={SANS} textAnchor="middle">
        <text x="136" y="366">Sen</text>
        <text x="182" y="366">Sel</text>
        <text x="228" y="366">Rab</text>
        <text x="274" y="366">Kam</text>
        <text x="320" y="366">Jum</text>
        <text x="366" y="366">Sab</text>
        <text x="410" y="366">Min</text>
      </g>

      {/* Donut card */}
      <rect x="446" y="180" width="170" height="202" rx="12" fill="#13141d" stroke="rgba(245,242,235,0.07)" />
      <text x="462" y="202" fontSize="11" fontWeight={600} fill="#f5f2eb" fontFamily={SANS}>
        Sumber Trafik
      </text>
      <text x="462" y="215" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
        30 hari terakhir
      </text>
      <g transform="rotate(-90 531 270)" fill="none" strokeWidth="15" strokeLinecap="butt">
        <circle cx="531" cy="270" r="38" stroke="#20212c" />
        <circle cx="531" cy="270" r="38" stroke="#eba44e" strokeDasharray="107 239" />
        <circle cx="531" cy="270" r="38" stroke="#a63d40" strokeDasharray="55 239" strokeDashoffset="-111" />
        <circle cx="531" cy="270" r="38" stroke="#6ee7b7" strokeDasharray="38 239" strokeDashoffset="-170" />
      </g>
      <text x="531" y="268" textAnchor="middle" fontSize="21" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        45%
      </text>
      <text x="531" y="281" textAnchor="middle" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
        organik
      </text>
      <g fontSize="8" fill="#b8afa7" fontFamily={SANS}>
        <circle cx="466" cy="332" r="3" fill="#eba44e" />
        <text x="474" y="335">Pencarian</text>
        <circle cx="466" cy="348" r="3" fill="#a63d40" />
        <text x="474" y="351">Sosial</text>
        <circle cx="466" cy="364" r="3" fill="#6ee7b7" />
        <text x="474" y="367">Langsung</text>
      </g>
      <g fontSize="8" fill="#f5f2eb" fontFamily={SANS} textAnchor="end" fontWeight={600}>
        <text x="602" y="335">45%</text>
        <text x="602" y="351">23%</text>
        <text x="602" y="367">16%</text>
      </g>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Hikari Notes                                                     */
/* ------------------------------------------------------------------ */
function NotesArt() {
  return (
    <>
      <defs>
        <linearGradient id="hikari-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#121a17" />
          <stop offset="60%" stopColor="#0d1311" />
          <stop offset="100%" stopColor="#0a0e0d" />
        </linearGradient>
        <radialGradient id="hikari-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="640" height="400" fill="url(#hikari-bg)" />
      <circle cx="560" cy="90" r="180" fill="url(#hikari-glow)" />
      <rect x="0" y="36" width="150" height="364" fill="#0e1513" />
      <line x1="150" y1="36" x2="150" y2="400" stroke="rgba(245,242,235,0.07)" />
      <BrowserBar url="notes.hikari.app" urlWidth={170} />

      {/* Sidebar */}
      <circle cx="34" cy="62" r="9" fill="rgba(110,231,183,0.16)" stroke="#6ee7b7" strokeWidth="1.2" />
      <circle cx="34" cy="62" r="3" fill="#6ee7b7" />
      <text x="50" y="67" fontSize="15" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        Hikari
      </text>

      <rect x="16" y="88" width="118" height="26" rx="8" fill="#0a100e" stroke="rgba(110,231,183,0.22)" />
      <circle cx="30" cy="101" r="4.5" fill="none" stroke="#6ee7b7" strokeWidth="1.2" opacity="0.7" />
      <line x1="33.5" y1="104.5" x2="37" y2="108" stroke="#6ee7b7" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <text x="44" y="104.5" fontSize="8" fill="#b8afa7" fontFamily={SANS}>
        Cari catatan...
      </text>

      <rect x="16" y="132" width="118" height="26" rx="8" fill="rgba(110,231,183,0.12)" />
      <rect x="26" y="141" width="8" height="8" rx="2" fill="#6ee7b7" />
      <text x="42" y="148.5" fontSize="8.5" fontWeight={600} fill="#6ee7b7" fontFamily={SANS}>
        Semua catatan
      </text>
      <text x="124" y="148.5" textAnchor="end" fontSize="8" fill="#6ee7b7" fontFamily={SANS} opacity="0.7">
        12
      </text>

      <g fontSize="8.5" fill="#b8afa7" fontFamily={SANS}>
        <circle cx="30" cy="181" r="3" fill="#eba44e" />
        <text x="42" y="184">Ide</text>
        <text x="124" y="184" textAnchor="end" fill="#7c8b83">5</text>
        <circle cx="30" cy="205" r="3" fill="#6ee7b7" />
        <text x="42" y="208">Kerja</text>
        <text x="124" y="208" textAnchor="end" fill="#7c8b83">4</text>
        <circle cx="30" cy="229" r="3" fill="#a63d40" />
        <text x="42" y="232">Pribadi</text>
        <text x="124" y="232" textAnchor="end" fill="#7c8b83">3</text>
      </g>

      <rect x="16" y="322" width="118" height="58" rx="10" fill="rgba(110,231,183,0.08)" stroke="rgba(110,231,183,0.2)" />
      <circle cx="34" cy="342" r="8" fill="#6ee7b7" opacity="0.9" />
      <path d="M 30.5 342 L 33 344.5 L 38 339.5" fill="none" stroke="#0d1311" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <text x="48" y="345" fontSize="8.5" fontWeight={600} fill="#f5f2eb" fontFamily={SANS}>
        Tersinkron
      </text>
      <text x="28" y="363" fontSize="7.5" fill="#8fa59b" fontFamily={SANS}>
        Terakhir: 2 menit lalu
      </text>

      {/* Main header */}
      <text x="174" y="66" fontSize="19" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        Catatan Saya
      </text>
      <text x="174" y="83" fontSize="8.5" fill="#8fa59b" fontFamily={SANS}>
        12 catatan · 3 dipin · autosave aktif
      </text>
      <rect x="540" y="50" width="78" height="26" rx="13" fill="#6ee7b7" />
      <text x="579" y="66.5" textAnchor="middle" fontSize="9" fontWeight={700} fill="#0c1311" fontFamily={SANS}>
        + Baru
      </text>

      <g>
        {[
          { x: 174, label: 'Semua', active: true },
          { x: 224, label: 'Ide', active: false },
          { x: 266, label: 'Kerja', active: false },
          { x: 314, label: 'Pribadi', active: false },
        ].map((chip) => (
          <g key={chip.label}>
            <rect
              x={chip.x}
              y="96"
              width={chip.label === 'Pribadi' ? 52 : 42}
              height="19"
              rx="9.5"
              fill={chip.active ? 'rgba(235,164,78,0.16)' : 'rgba(245,242,235,0.04)'}
              stroke={chip.active ? 'rgba(235,164,78,0.4)' : 'rgba(245,242,235,0.08)'}
            />
            <text
              x={chip.x + (chip.label === 'Pribadi' ? 26 : 21)}
              y="108.5"
              textAnchor="middle"
              fontSize="7.8"
              fontWeight={chip.active ? 700 : 500}
              fill={chip.active ? '#eba44e' : '#b8afa7'}
              fontFamily={SANS}
            >
              {chip.label}
            </text>
          </g>
        ))}
      </g>

      {/* Kartu catatan 1 */}
      <g>
        <rect x="174" y="128" width="142" height="152" rx="12" fill="#141b18" stroke="rgba(110,231,183,0.22)" />
        <rect x="174" y="128" width="142" height="4" rx="2" fill="#6ee7b7" />
        <circle cx="300" cy="148" r="3" fill="#6ee7b7" />
        <text x="188" y="160" fontSize="12.5" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
          Ide tulisan
        </text>
        <rect x="188" y="176" width="110" height="5" rx="2.5" fill="#f5f2eb" opacity="0.17" />
        <rect x="188" y="188" width="94" height="5" rx="2.5" fill="#f5f2eb" opacity="0.13" />
        <rect x="188" y="200" width="104" height="5" rx="2.5" fill="#f5f2eb" opacity="0.13" />
        <rect x="188" y="212" width="68" height="5" rx="2.5" fill="#f5f2eb" opacity="0.13" />
        <rect x="188" y="254" width="46" height="16" rx="8" fill="rgba(110,231,183,0.12)" />
        <text x="211" y="265" textAnchor="middle" fontSize="7.5" fontWeight={600} fill="#6ee7b7" fontFamily={SANS}>
          #ide
        </text>
        <text x="302" y="265" textAnchor="end" fontSize="7.5" fill="#7c8b83" fontFamily={SANS}>
          2 mnt lalu
        </text>
      </g>

      {/* Kartu catatan 2 */}
      <g>
        <rect x="326" y="128" width="142" height="130" rx="12" fill="#18170f" stroke="rgba(235,164,78,0.28)" />
        <rect x="326" y="128" width="142" height="4" rx="2" fill="#eba44e" />
        <text x="340" y="154" fontSize="7" fontWeight={700} letterSpacing="1.3" fill="#eba44e" fontFamily={SANS}>
          DIPIN
        </text>
        <text x="340" y="176" fontSize="12.5" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
          Rencana minggu
        </text>
        <rect x="340" y="192" width="112" height="5" rx="2.5" fill="#f5f2eb" opacity="0.17" />
        <rect x="340" y="204" width="88" height="5" rx="2.5" fill="#f5f2eb" opacity="0.13" />
        <rect x="340" y="216" width="96" height="5" rx="2.5" fill="#f5f2eb" opacity="0.13" />
        <rect x="340" y="232" width="46" height="16" rx="8" fill="rgba(235,164,78,0.14)" />
        <text x="363" y="243" textAnchor="middle" fontSize="7.5" fontWeight={600} fill="#eba44e" fontFamily={SANS}>
          #kerja
        </text>
      </g>

      {/* Kartu catatan 3 */}
      <g>
        <rect x="478" y="128" width="138" height="172" rx="12" fill="#191316" stroke="rgba(166,61,64,0.35)" />
        <rect x="478" y="128" width="138" height="4" rx="2" fill="#a63d40" />
        <text x="492" y="157" fontSize="12.5" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
          Checklist rilis
        </text>
        {[0, 1, 2, 3].map((row) => (
          <g key={row}>
            <rect
              x="492"
              y={174 + row * 23}
              width="11"
              height="11"
              rx="3"
              fill={row < 2 ? 'rgba(110,231,183,0.18)' : 'rgba(245,242,235,0.04)'}
              stroke={row < 2 ? '#6ee7b7' : 'rgba(245,242,235,0.25)'}
              strokeWidth="1"
            />
            {row < 2 ? (
              <path
                d={`M 494.5 ${179.5 + row * 23} L 497 ${182 + row * 23} L 501 ${177 + row * 23}`}
                fill="none"
                stroke="#6ee7b7"
                strokeWidth="1.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
            <rect
              x="510"
              y={177 + row * 23}
              width={row % 2 === 0 ? 82 : 62}
              height="5"
              rx="2.5"
              fill="#f5f2eb"
              opacity="0.15"
            />
          </g>
        ))}
        <rect x="492" y="272" width="44" height="16" rx="8" fill="rgba(166,61,64,0.2)" />
        <text x="514" y="283" textAnchor="middle" fontSize="7.5" fontWeight={600} fill="#e6918f" fontFamily={SANS}>
          #rilis
        </text>
      </g>

      {/* Kartu catatan 4 */}
      <g>
        <rect x="174" y="292" width="142" height="86" rx="12" fill="#121915" stroke="rgba(245,242,235,0.08)" />
        <text x="188" y="316" fontSize="11.5" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
          Buku bacaan
        </text>
        <rect x="188" y="330" width="102" height="5" rx="2.5" fill="#f5f2eb" opacity="0.15" />
        <rect x="188" y="342" width="72" height="5" rx="2.5" fill="#f5f2eb" opacity="0.11" />
        <circle cx="300" cy="354" r="3" fill="#eba44e" />
      </g>

      {/* Quick capture */}
      <rect x="326" y="330" width="290" height="38" rx="13" fill="#0a0e0d" stroke="rgba(110,231,183,0.28)" />
      <circle cx="346" cy="349" r="8" fill="rgba(110,231,183,0.16)" />
      <path d="M 346 344 V 354 M 341 349 H 351" stroke="#6ee7b7" strokeWidth="1.4" strokeLinecap="round" />
      <text x="362" y="352" fontSize="9" fill="#8fa59b" fontFamily={SANS}>
        Tulis pikiran baru...
      </text>
      <rect x="558" y="339" width="46" height="20" rx="10" fill="rgba(235,164,78,0.16)" />
      <text x="581" y="352" textAnchor="middle" fontSize="7.5" fontWeight={700} fill="#eba44e" fontFamily={SANS}>
        Simpan
      </text>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Machi Travel                                                     */
/* ------------------------------------------------------------------ */
function TravelArt() {
  return (
    <>
      <defs>
        <linearGradient id="machi-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#231318" />
          <stop offset="55%" stopColor="#130d14" />
          <stop offset="100%" stopColor="#0b0810" />
        </linearGradient>
        <linearGradient id="machi-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3b1d2a" />
          <stop offset="55%" stopColor="#8a3d36" />
          <stop offset="100%" stopColor="#d99b52" />
        </linearGradient>
        <radialGradient id="machi-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe1a8" />
          <stop offset="65%" stopColor="#eba44e" />
          <stop offset="100%" stopColor="#a63d40" />
        </radialGradient>
        <linearGradient id="machi-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#a63d40" stopOpacity="0.1" />
        </linearGradient>
        <radialGradient id="machi-amber-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
        </radialGradient>
        <clipPath id="machi-frame">
          <rect x="352" y="78" width="266" height="244" rx="18" />
        </clipPath>
      </defs>

      <rect width="640" height="400" fill="url(#machi-bg)" />
      <circle cx="80" cy="370" r="190" fill="url(#machi-amber-glow)" opacity="0.55" />
      <BrowserBar url="machi-travel.id" urlWidth={160} />

      {/* Nav */}
      <text x="56" y="65" fontSize="16" fontWeight={600} letterSpacing="1.6" fill="#f5f2eb" fontFamily={DISPLAY}>
        Machi
      </text>
      <circle cx="118" cy="60" r="3" fill="#eba44e" />
      <g fontSize="8.5" fill="#b8afa7" fontFamily={SANS}>
        <text x="300" y="63">Destinasi</text>
        <text x="352" y="63">Rute</text>
        <text x="392" y="63">Cerita</text>
        <text x="436" y="63">Bantuan</text>
      </g>
      <rect x="560" y="49" width="56" height="22" rx="11" fill="rgba(235,164,78,0.1)" stroke="rgba(235,164,78,0.35)" />
      <text x="588" y="63.5" textAnchor="middle" fontSize="8" fontWeight={600} fill="#eba44e" fontFamily={SANS}>
        Masuk
      </text>

      {/* Headline kiri */}
      <rect x="56" y="94" width="112" height="20" rx="10" fill="rgba(235,164,78,0.1)" stroke="rgba(235,164,78,0.3)" />
      <circle cx="69" cy="104" r="3" fill="#eba44e" />
      <text x="78" y="107" fontSize="7.5" fontWeight={600} letterSpacing="0.5" fill="#eba44e" fontFamily={SANS}>
        JELAJAH JEPANG 2026
      </text>

      <text x="56" y="151" fontSize="31" fontWeight={600} fill="#f5f2eb" fontFamily={DISPLAY}>
        Temukan Jepang
      </text>
      <text x="56" y="185" fontSize="25" fontWeight={600} fill="#eba44e" fontFamily={DISPLAY}>
        di luar musim ramai.
      </text>
      <text x="56" y="209" fontSize="9.5" fill="#b8afa7" fontFamily={SANS}>
        Rute kurasi, penginapan lokal, dan cerita dari orang-orang
      </text>
      <text x="56" y="222" fontSize="9.5" fill="#b8afa7" fontFamily={SANS}>
        yang tinggal di kotanya.
      </text>

      {/* Search bar */}
      <rect x="56" y="244" width="282" height="44" rx="14" fill="#f5f2eb" />
      <text x="72" y="260" fontSize="7" fontWeight={700} letterSpacing="1.2" fill="#8a7f72" fontFamily={SANS}>
        DESTINASI
      </text>
      <circle cx="76" cy="272" r="3.2" fill="none" stroke="#a63d40" strokeWidth="1.3" />
      <path d="M 78.5 274.5 L 81 277" stroke="#a63d40" strokeWidth="1.3" strokeLinecap="round" />
      <text x="87" y="275" fontSize="9.5" fontWeight={600} fill="#231517" fontFamily={SANS}>
        Kyoto, Jepang
      </text>
      <line x1="186" y1="255" x2="186" y2="277" stroke="rgba(35,21,23,0.14)" />
      <text x="200" y="260" fontSize="7" fontWeight={700} letterSpacing="1.2" fill="#8a7f72" fontFamily={SANS}>
        TANGGAL
      </text>
      <text x="200" y="275" fontSize="9.5" fontWeight={600} fill="#231517" fontFamily={SANS}>
        12 – 18 Okt
      </text>
      <circle cx="312" cy="266" r="15" fill="#eba44e" />
      <circle cx="309.5" cy="263.5" r="4.5" fill="none" stroke="#1a1110" strokeWidth="1.8" />
      <path d="M 313 267 L 317 271" stroke="#1a1110" strokeWidth="1.8" strokeLinecap="round" />

      {/* Chip destinasi */}
      <g>
        {[
          { x: 56, label: 'Kyoto', active: true, w: 52 },
          { x: 114, label: 'Osaka', active: false, w: 52 },
          { x: 172, label: 'Nara', active: false, w: 48 },
          { x: 226, label: 'Kanazawa', active: false, w: 68 },
        ].map((chip) => (
          <g key={chip.label}>
            <rect
              x={chip.x}
              y="304"
              width={chip.w}
              height="22"
              rx="11"
              fill={chip.active ? 'url(#machi-fade)' : 'rgba(245,242,235,0.04)'}
              stroke={chip.active ? 'rgba(235,164,78,0.45)' : 'rgba(245,242,235,0.1)'}
            />
            <text
              x={chip.x + chip.w / 2}
              y="318.5"
              textAnchor="middle"
              fontSize="8"
              fontWeight={chip.active ? 700 : 500}
              fill={chip.active ? '#eba44e' : '#b8afa7'}
              fontFamily={SANS}
            >
              {chip.label}
            </text>
          </g>
        ))}
      </g>

      <g fontSize="8" fill="#8d8380" fontFamily={SANS}>
        <text x="56" y="352">★ 4,9 · 120+ destinasi terkurasi</text>
        <text x="56" y="367">Dipercaya 18.000+ pelancong</text>
      </g>

      {/* Ilustrasi kanan */}
      <g clipPath="url(#machi-frame)">
        <rect x="352" y="78" width="266" height="244" fill="url(#machi-sky)" />
        <circle cx="505" cy="190" r="52" fill="url(#machi-sun)" opacity="0.95" />
        <circle cx="505" cy="190" r="70" fill="none" stroke="rgba(255,225,168,0.2)" strokeWidth="1" />
        <path d="M 352 254 C 392 232 428 248 462 226 C 492 208 528 228 558 214 C 588 200 606 214 618 208 L 618 322 L 352 322 Z" fill="#4a222c" />
        <path d="M 352 276 C 388 262 420 270 452 252 C 484 236 512 252 546 240 C 576 230 604 244 618 238 L 618 322 L 352 322 Z" fill="#2b1622" />
        <path d="M 352 296 C 384 286 420 294 456 282 C 492 270 530 286 566 276 C 592 270 608 276 618 274 L 618 322 L 352 322 Z" fill="#160e16" />
        {/* Torii */}
        <g fill="#120b12">
          <rect x="486" y="224" width="7" height="70" rx="1.5" transform="rotate(2 490 259)" />
          <rect x="527" y="224" width="7" height="70" rx="1.5" transform="rotate(-2 530 259)" />
          <path d="M 466 216 C 486 224 532 224 554 214 L 552 224 C 530 232 488 232 468 226 Z" />
          <rect x="478" y="238" width="64" height="7" rx="2" />
        </g>
        <g stroke="#1b0f16" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.75">
          <path d="M 420 142 q 5 -5 10 0 q 5 -5 10 0" />
          <path d="M 438 130 q 4 -4 8 0 q 4 -4 8 0" />
        </g>
        <g fill="none" stroke="rgba(245,242,235,0.17)" strokeWidth="1">
          <path d="M 352 294 C 392 288 420 292 458 286" />
          <path d="M 352 302 C 398 296 432 300 472 292" />
        </g>
      </g>
      <rect x="352" y="78" width="266" height="244" rx="18" fill="none" stroke="rgba(235,164,78,0.32)" />

      {/* Kartu itinerary melayang */}
      <g>
        <rect x="512" y="282" width="110" height="58" rx="12" fill="#130d15" stroke="rgba(235,164,78,0.35)" />
        <rect x="523" y="293" width="32" height="32" rx="9" fill="rgba(235,164,78,0.16)" />
        <path d="M 539 301 L 543 309 L 539 317 L 535 309 Z" fill="#eba44e" />
        <text x="562" y="305" fontSize="8.5" fontWeight={700} fill="#f5f2eb" fontFamily={SANS}>
          Kyoto · 5 hari
        </text>
        <text x="562" y="318" fontSize="7.5" fill="#b8afa7" fontFamily={SANS}>
          ¥ 84.000 / orang
        </text>
        <text x="523" y="334" fontSize="7" fill="#eba44e" fontFamily={SANS} fontWeight={600}>
          ★ 4,9 · 214 ulasan
        </text>
      </g>
    </>
  )
}
