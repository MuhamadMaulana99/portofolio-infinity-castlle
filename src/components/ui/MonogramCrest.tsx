import { profile } from '../../data/portfolio'

/**
 * "Crest" profil orisinal: monogram MM di dalam gerbang lentera.
 * Dibuat sepenuhnya dari SVG + CSS, tanpa foto stok.
 */
export function MonogramCrest() {
  return (
    <div className="wood-panel relative flex h-full min-h-[25rem] flex-col justify-between overflow-hidden rounded-3xl border border-amber-warm/15 p-6 sm:p-8">
      <div
        aria-hidden="true"
        className="shoji-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_50%_44%,black,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.24),transparent_65%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-glow/55 to-transparent"
      />

      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-cream/45">
          Profil · {profile.initials}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-mint-soft/20 bg-mint-soft/[0.06] px-2.5 py-1 text-[10px] font-semibold tracking-wide text-mint-soft">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-soft/60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-mint-soft" />
          </span>
          Open to work
        </span>
      </div>

      <div className="relative mx-auto my-5 flex aspect-square w-full max-w-[16.5rem] items-center justify-center">
        <svg viewBox="0 0 260 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <radialGradient id="crest-core" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#eba44e" stopOpacity="0.2" />
              <stop offset="65%" stopColor="#eba44e" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="crest-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f3c37e" />
              <stop offset="50%" stopColor="#eba44e" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#a63d40" stopOpacity="0.55" />
            </linearGradient>
          </defs>

          <circle cx="130" cy="130" r="84" fill="url(#crest-core)" />
          <circle cx="130" cy="130" r="117" fill="none" stroke="rgba(217,155,82,0.16)" strokeWidth="1" />
          <circle
            cx="130"
            cy="130"
            r="106"
            fill="none"
            stroke="url(#crest-ring)"
            strokeWidth="1.4"
            strokeDasharray="1 9"
            strokeLinecap="round"
          />
          <circle cx="130" cy="130" r="88" fill="rgba(9,7,13,0.55)" stroke="rgba(235,164,78,0.28)" strokeWidth="1" />

          {/* Gerbang lentera */}
          <path
            d="M 72 158 V 124 C 72 86 97 62 130 62 C 163 62 188 86 188 124 V 158"
            fill="none"
            stroke="rgba(235,164,78,0.24)"
            strokeWidth="1.2"
          />
          <path
            d="M 86 158 V 126 C 86 96 105 77 130 77 C 155 77 174 96 174 126 V 158"
            fill="none"
            stroke="rgba(235,164,78,0.14)"
            strokeWidth="1"
          />

          {/* Penanda arah */}
          <g stroke="rgba(235,164,78,0.55)" strokeWidth="1.6" strokeLinecap="round">
            <line x1="130" y1="8" x2="130" y2="22" />
            <line x1="130" y1="238" x2="130" y2="252" />
            <line x1="8" y1="130" x2="22" y2="130" />
            <line x1="238" y1="130" x2="252" y2="130" />
          </g>

          {/* Lentera kecil di empat penjuru */}
          {[
            [50, 50],
            [210, 50],
            [50, 210],
            [210, 210],
          ].map(([cx, cy]) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r="10" fill="rgba(235,164,78,0.12)" />
              <rect x={cx - 2.4} y={cy - 4} width="4.8" height="8" rx="2.4" fill="#eba44e" />
              <line x1={cx} y1={cy - 8} x2={cx} y2={cy - 4} stroke="#d99b52" strokeWidth="1" />
            </g>
          ))}

          {/* Garis lantai */}
          <line x1="44" y1="186" x2="216" y2="186" stroke="rgba(235,164,78,0.2)" strokeWidth="1" />
          <line x1="64" y1="193" x2="196" y2="193" stroke="rgba(235,164,78,0.1)" strokeWidth="1" />
          <path d="M 118 186 L 130 200 L 142 186" fill="none" stroke="rgba(235,164,78,0.35)" strokeWidth="1.2" />
        </svg>

        <div className="relative text-center">
          <span className="text-gradient-amber block font-display text-6xl font-semibold leading-none tracking-[-0.04em] sm:text-7xl">
            {profile.initials}
          </span>
          <span className="mt-3 block text-[10px] font-semibold uppercase tracking-[0.34em] text-cream/50">
            Frontend
          </span>
        </div>
      </div>

      <div className="relative">
        <p className="font-display text-xl font-semibold text-cream sm:text-2xl">{profile.name}</p>
        <p className="mt-1.5 text-sm text-cream-dim">
          {profile.role} <span className="text-amber-glow/60">·</span> {profile.location}
        </p>
      </div>
    </div>
  )
}
