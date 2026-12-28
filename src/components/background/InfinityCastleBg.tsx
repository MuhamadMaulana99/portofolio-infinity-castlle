import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef } from 'react'
import noiseUrl from '../../assets/noise.svg'
import { CastleCrows } from './CastleCrows'
import { InfinityCastleEngine } from './engine'

interface InfinityCastleBgProps {
  /** true = animasi + scroll-driven aktif; false = poster/pose tenang (reduced motion / dijeda). */
  active: boolean
}

type DebugWindow = Window & { __infinityEngine?: InfinityCastleEngine }

/**
 * Latar "Infinity Castle — Endless Rooms":
 * kanvas kastel scroll-driven → gagak scroll-driven → veil peredup → scrim teks → grain.
 * Semua layer dekoratif berada di belakang konten dan tidak menangkap pointer.
 */
export function InfinityCastleBg({ active }: InfinityCastleBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<InfinityCastleEngine | null>(null)

  // scrollY halaman (px) dari Framer Motion; tidak memicu re-render React.
  const { scrollY } = useScroll()
  const scrollVh = useTransform(scrollY, (value) => value / Math.max(1, window.innerHeight))
  const smoothVh = useSpring(scrollVh, { stiffness: 85, damping: 24, mass: 0.7 })
  // Overlay gelap trim yang meredup bertahap setelah Hero agar teks tetap kontras.
  const veilOpacity = useTransform(smoothVh, [0.32, 1.08], [0, 0.64])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let engine: InfinityCastleEngine
    try {
      engine = new InfinityCastleEngine(canvas)
    } catch (error) {
      console.error('Gagal menginisialisasi latar animasi:', error)
      return
    }

    engineRef.current = engine
    if (import.meta.env.DEV) {
      ;(window as DebugWindow).__infinityEngine = engine
    }

    return () => {
      if (import.meta.env.DEV) {
        delete (window as DebugWindow).__infinityEngine
      }
      engine.destroy()
      engineRef.current = null
    }
  }, [])

  useEffect(() => {
    engineRef.current?.setActive(active)
  }, [active])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return

    const push = (value: number) => engine.setScroll(value, window.innerHeight)
    push(scrollY.get())
    const unsubscribe = scrollY.on('change', push)
    const handleResize = () => push(scrollY.get())
    window.addEventListener('resize', handleResize)

    return () => {
      unsubscribe()
      window.removeEventListener('resize', handleResize)
    }
  }, [scrollY])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#07050b]"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Veil peredup scroll: opacity-only, di atas kanvas */}
      <motion.div
        aria-hidden="true"
        data-bg-veil=""
        className="absolute inset-0 bg-[#08050d]"
        style={{ opacity: veilOpacity }}
      />

      {/* Scrim desktop: kiri gelap untuk teks hero, kanan membuka pemandangan istana */}
      <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgba(7,5,11,0.97)_0%,rgba(7,5,11,0.94)_22%,rgba(7,5,11,0.85)_38%,rgba(7,5,11,0.5)_52%,rgba(7,5,11,0.12)_65%,rgba(7,5,11,0)_75%)] lg:block" />

      {/* Scrim mobile/tablet: atas gelap agar teks terbaca, bawah lebih terbuka */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,5,11,0.95)_0%,rgba(7,5,11,0.93)_30%,rgba(7,5,11,0.86)_48%,rgba(7,5,11,0.76)_62%,rgba(7,5,11,0.46)_74%,rgba(7,5,11,0.14)_85%,rgba(7,5,11,0)_92%,rgba(7,5,11,0.55)_100%)] lg:hidden" />

      {/* Gagak scroll-driven: di atas veil & scrim, di bawah konten, vignette, dan grain */}
      <CastleCrows active={active} scrollY={scrollY} smoothVh={smoothVh} />

      {/* Kisi shoji tipis di atas pemandangan */}
      <div className="shoji-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_68%_42%,black_12%,transparent_72%)]" />

      {/* Vignette & fade atas/bawah */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#06040a]/90 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#06040a] via-[#06040a]/55 to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,3,8,0.6)_100%)]" />

      {/* Grain halus */}
      <div
        className="absolute inset-0 opacity-[0.055] mix-blend-soft-light"
        style={{ backgroundImage: `url(${noiseUrl})`, backgroundSize: '240px 240px' }}
      />
    </div>
  )
}
