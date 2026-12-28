import { useCallback, useEffect, useRef, useState } from 'react'
import { AmbientSynth } from '../audio/ambientSynth'

const VOLUME_KEY = 'mm-music-volume'
const MUTED_KEY = 'mm-music-muted'
const DEFAULT_VOLUME = 0.65

interface MusicEngine {
  play: () => Promise<void>
  pause: () => void
  setVolume: (value: number) => void
  dispose: () => void
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY)
    if (raw === null) return DEFAULT_VOLUME
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) return DEFAULT_VOLUME
    return clamp01(parsed)
  } catch {
    return DEFAULT_VOLUME
  }
}

function readStoredMuted(): boolean {
  try {
    return window.localStorage.getItem(MUTED_KEY) === '1'
  } catch {
    return false
  }
}

/** Engine alternatif jika Anda mengisi music.src dengan file audio berlisensi. */
function createAudioEngine(src: string, initialVolume: number): MusicEngine {
  let audio: HTMLAudioElement | null = null
  let volume = clamp01(initialVolume)

  return {
    async play() {
      if (!audio) {
        audio = new Audio(src)
        audio.loop = true
        audio.preload = 'auto'
        audio.volume = volume
      }
      await audio.play()
    },
    pause() {
      audio?.pause()
    },
    setVolume(value: number) {
      volume = clamp01(value)
      if (audio) audio.volume = volume
    },
    dispose() {
      if (!audio) return
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audio = null
    },
  }
}

export function useAmbientMusic(src?: string | null) {
  const [volume, setVolumeState] = useState(readStoredVolume)
  const [muted, setMutedState] = useState(readStoredMuted)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const engineRef = useRef<MusicEngine | null>(null)
  const playingRef = useRef(false)
  const volumeRef = useRef(volume)
  const mutedRef = useRef(muted)
  const busyRef = useRef(false)
  const hiddenPausedRef = useRef(false)

  useEffect(() => {
    try {
      window.localStorage.setItem(VOLUME_KEY, String(volume))
      window.localStorage.setItem(MUTED_KEY, muted ? '1' : '0')
    } catch {
      // Penyimpanan bisa dinonaktifkan di mode privat; abaikan dengan aman.
    }
  }, [volume, muted])

  const toggle = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setError(null)

    try {
      if (playingRef.current) {
        engineRef.current?.pause()
        playingRef.current = false
        setPlaying(false)
        return
      }

      if (!engineRef.current) {
        engineRef.current = src
          ? createAudioEngine(src, volumeRef.current)
          : new AmbientSynth(volumeRef.current)
      }

      engineRef.current.setVolume(mutedRef.current ? 0 : volumeRef.current)
      await engineRef.current.play()

      playingRef.current = true
      setPlaying(true)
    } catch (err) {
      playingRef.current = false
      setPlaying(false)
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'Musik belum bisa diputar di browser ini.',
      )
    } finally {
      busyRef.current = false
    }
  }, [src])

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current
    mutedRef.current = next
    setMutedState(next)
    engineRef.current?.setVolume(next ? 0 : volumeRef.current)
  }, [])

  const setVolume = useCallback((value: number) => {
    const next = clamp01(value)
    volumeRef.current = next
    setVolumeState(next)

    if (mutedRef.current && next > 0) {
      mutedRef.current = false
      setMutedState(false)
    }

    engineRef.current?.setVolume(mutedRef.current ? 0 : next)
  }, [])

  // Jeda musik saat tab tidak terlihat, lanjutkan ketika kembali (jika sedang diputar).
  useEffect(() => {
    const handleVisibility = () => {
      const engine = engineRef.current
      if (!engine || !playingRef.current) return

      if (document.hidden) {
        engine.pause()
        hiddenPausedRef.current = true
      } else if (hiddenPausedRef.current) {
        hiddenPausedRef.current = false
        void engine.play().catch(() => {
          playingRef.current = false
          setPlaying(false)
        })
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  useEffect(() => {
    return () => {
      engineRef.current?.dispose()
      engineRef.current = null
      playingRef.current = false
    }
  }, [])

  return { playing, toggle, volume, setVolume, muted, toggleMute, error }
}
