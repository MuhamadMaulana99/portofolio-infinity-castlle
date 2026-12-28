import { useReducedMotion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { useState } from 'react'
import { InfinityCastleBg } from '../background/InfinityCastleBg'

type MotionPreference = 'auto' | 'on' | 'off'

const MOTION_KEY = 'mm-bg-motion'

function readMotionPreference(): MotionPreference {
  try {
    const stored = window.localStorage.getItem(MOTION_KEY)
    if (stored === 'on' || stored === 'off') return stored
  } catch {
    // localStorage can be unavailable in private mode.
  }
  return 'auto'
}

/**
 * Mengatur preferensi animasi latar:
 * - auto: ikut prefers-reduced-motion
 * - on/off: pilihan eksplisit pengguna (tersimpan di localStorage)
 * Tombol kecil di kiri bawah untuk menjeda / menyalakan animasi latar.
 */
export function Background() {
  const reduceMotion = useReducedMotion()
  const [preference, setPreference] = useState<MotionPreference>(readMotionPreference)

  const animate = preference === 'on' || (preference === 'auto' && !reduceMotion)
  const toggleLabel = animate ? 'Jeda animasi latar' : 'Aktifkan animasi latar'

  const toggleMotion = () => {
    const next: MotionPreference = animate ? 'off' : 'on'
    setPreference(next)
    try {
      window.localStorage.setItem(MOTION_KEY, next)
    } catch {
      // Abaikan jika penyimpanan tidak tersedia.
    }
  }

  return (
    <>
      <InfinityCastleBg active={animate} />

      <button
        type="button"
        onClick={toggleMotion}
        aria-pressed={animate}
        aria-label={toggleLabel}
        title={toggleLabel}
        className="fixed bottom-4 left-4 z-50 inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full border border-amber-warm/25 bg-[#0e0a12]/86 text-cream/70 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-[border-color,color,background-color] duration-300 hover:border-amber-glow/45 hover:text-amber-glow sm:bottom-6 sm:left-6 sm:w-auto sm:px-4"
      >
        {animate ? (
          <Pause size={14} aria-hidden="true" />
        ) : (
          <Play size={14} aria-hidden="true" />
        )}
        <span className="hidden text-[11px] font-semibold tracking-[0.14em] uppercase sm:inline">
          Latar {animate ? 'aktif' : 'diam'}
        </span>
      </button>
    </>
  )
}
