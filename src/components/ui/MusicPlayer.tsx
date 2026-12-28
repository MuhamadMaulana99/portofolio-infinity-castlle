import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronUp, Music2, Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { music } from '../../data/portfolio'
import { useAmbientMusic } from '../../hooks/useAmbientMusic'
import { EASE_SHOJI } from '../../utils/motion'

function Equalizer({ playing }: { playing: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-4 shrink-0 items-end gap-[3px] ${playing ? 'is-playing' : ''}`}
    >
      <span className="eq-bar" />
      <span className="eq-bar" />
      <span className="eq-bar" />
      <span className="eq-bar" />
    </span>
  )
}

function PlayButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Jeda musik suasana' : 'Putar musik suasana'}
      aria-pressed={playing}
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f0b665] to-[#d99b52] text-[#160f10] shadow-[0_10px_28px_-10px_rgba(235,164,78,0.8)] transition-transform duration-300 ease-shoji hover:scale-105 active:scale-95"
    >
      {playing ? (
        <Pause size={17} fill="currentColor" aria-hidden="true" />
      ) : (
        <Play size={17} fill="currentColor" className="translate-x-px" aria-hidden="true" />
      )}
    </button>
  )
}

interface PlayerContentProps {
  playing: boolean
  onToggle: () => void
  volume: number
  onVolumeChange: (value: number) => void
  muted: boolean
  onToggleMute: () => void
  error: string | null
  onClose: () => void
}

function PlayerContent({
  playing,
  onToggle,
  volume,
  onVolumeChange,
  muted,
  onToggleMute,
  error,
  onClose,
}: PlayerContentProps) {
  const effectiveVolume = muted ? 0 : volume

  return (
    <div role="group" aria-label="Pemutar musik suasana">
      <div className="flex items-start gap-3">
        <span className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-warm/25 bg-amber-glow/10 text-amber-glow">
          <Music2 size={19} aria-hidden="true" />
          {playing ? (
            <span className="absolute -right-1 -bottom-1 inline-flex h-4 items-center rounded-full border border-amber-warm/25 bg-[#170f12] px-1">
              <Equalizer playing />
            </span>
          ) : null}
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[9.5px] font-bold tracking-[0.2em] text-amber-glow/85 uppercase">
            Musik suasana
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-cream">{music.title}</p>
          <p className="mt-0.5 truncate text-[10.5px] text-cream/50">{music.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Ringkas pemutar musik"
          className="-mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-cream/50 transition-colors hover:bg-cream/5 hover:text-cream"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2.5">
        <PlayButton playing={playing} onToggle={onToggle} />

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Aktifkan suara musik' : 'Bisukan musik'}
          aria-pressed={muted}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-cream/60 transition-colors hover:bg-cream/5 hover:text-amber-glow"
        >
          {muted || effectiveVolume === 0 ? (
            <VolumeX size={16} aria-hidden="true" />
          ) : (
            <Volume2 size={16} aria-hidden="true" />
          )}
        </button>

        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={effectiveVolume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          aria-label="Volume musik"
          className="music-range min-w-0 flex-1"
          style={{ '--range-progress': `${Math.round(effectiveVolume * 100)}%` } as CSSProperties}
        />

        <span className="w-8 shrink-0 text-right text-[10px] text-cream/45 tabular-nums">
          {Math.round(effectiveVolume * 100)}%
        </span>
      </div>

      {error ? (
        <p role="alert" className="mt-2.5 text-[11px] leading-snug text-[#e69a97]">
          {error}
        </p>
      ) : (
        <p className="mt-2.5 text-[10.5px] leading-snug text-cream/50">{music.note}</p>
      )}
    </div>
  )
}

/**
 * Player musik mengambang.
 * - Mobile: tombol bulat di kanan bawah yang membuka panel.
 * - Desktop: pil mini yang bisa di-ringkas/diperluas; default ringkas agar tidak menutupi konten.
 * Musik default adalah komposisi orisinal hasil sintesis Web Audio API (tanpa file eksternal).
 */
export function MusicPlayer() {
  const { playing, toggle, volume, setVolume, muted, toggleMute, error } = useAmbientMusic(
    music.src,
  )
  const [open, setOpen] = useState(false)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  if (!music.enabled) return null

  const handleToggle = () => {
    void toggle()
  }

  const contentProps: PlayerContentProps = {
    playing,
    onToggle: handleToggle,
    volume,
    onVolumeChange: setVolume,
    muted,
    onToggleMute: toggleMute,
    error,
    onClose: () => setOpen(false),
  }

  return (
    <div
      data-music-player
      className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6"
    >
      {/* Panel mobile */}
      <AnimatePresence>
        {open ? (
          <motion.div
            id="music-panel-mobile"
            key="music-panel-mobile"
            initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE_SHOJI }}
            className="w-[min(20rem,calc(100vw-2rem))] origin-bottom-right rounded-2xl border border-amber-warm/25 bg-[#0e0a12]/95 p-4 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:hidden"
          >
            <PlayerContent {...contentProps} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Tombol mobile */}
      <button
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        aria-label={open ? 'Tutup pemutar musik' : 'Buka pemutar musik'}
        aria-expanded={open}
        aria-controls="music-panel-mobile"
        className="relative inline-flex size-12 items-center justify-center rounded-full border border-amber-warm/35 bg-[#140e16]/92 text-amber-glow shadow-[0_16px_40px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl transition-transform duration-300 ease-shoji hover:scale-105 active:scale-95 sm:hidden"
      >
        {open ? (
          <X size={19} aria-hidden="true" />
        ) : (
          <>
            {playing ? (
              <Equalizer playing />
            ) : (
              <Music2 size={19} aria-hidden="true" />
            )}
            {playing ? (
              <span className="absolute -top-0.5 -right-0.5 size-3 rounded-full border-2 border-[#140e16] bg-mint-soft" />
            ) : null}
          </>
        )}
      </button>

      {/* Player desktop */}
      <div className="hidden sm:block">
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.div
              id="music-panel-desktop"
              key="music-panel-desktop"
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: reduceMotion ? 0 : 0.38, ease: EASE_SHOJI }}
              className="w-80 origin-bottom-right rounded-2xl border border-amber-warm/25 bg-[#0e0a12]/95 p-4 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl"
            >
              <PlayerContent {...contentProps} />
            </motion.div>
          ) : (
            <motion.div
              key="music-pill"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
              transition={{ duration: reduceMotion ? 0 : 0.3, ease: EASE_SHOJI }}
              className="glass-chip flex origin-bottom-right items-center gap-2 rounded-full py-1.5 pr-3 pl-1.5"
            >
              <PlayButton playing={playing} onToggle={handleToggle} />
              <Equalizer playing={playing} />
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-expanded={false}
                aria-controls="music-panel-desktop"
                aria-label="Buka kontrol musik dan volume"
                className="group flex min-w-0 items-center gap-1.5 rounded-full px-1 py-1 text-left"
              >
                <span className="min-w-0">
                  <span className="block text-[9.5px] font-bold tracking-[0.2em] text-amber-glow/85 uppercase">
                    Musik suasana
                  </span>
                  <span className="block max-w-[9.75rem] truncate text-xs font-semibold text-cream">
                    {music.title}
                  </span>
                </span>
                <ChevronUp
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-cream/45 transition-transform duration-300 ease-shoji group-hover:-translate-y-0.5 group-hover:text-amber-glow"
                />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
