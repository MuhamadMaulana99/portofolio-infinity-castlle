import {
  motion,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

/**
 * Gagak-gagak Infinity Castle — siluet SVG orisinal yang meluncur mengikuti scroll.
 *
 * - 2 gagak jauh (kecil, blur statis tipis, rim light samar).
 * - 3 gagak dekat (tajam, lebih besar, rim light amber/abu).
 * - Posisi, rotasi, skala, dan opacity adalah fungsi langsung dari posisi scroll,
 *   sehingga otomatis berbalik saat pengguna scroll ke atas.
 * - Kepakan sayap memakai CSS keyframe; durasinya sedikit merespons kecepatan scroll
 *   (di-clamp) lewat CSS variable.
 * - Saat `active` false (reduced motion / dijeda), gagak menjadi siluet statis.
 */

interface CastleCrowsProps {
  active: boolean
  scrollY: MotionValue<number>
  /** Posisi scroll dalam satuan tinggi viewport (1 = 1 layar), sudah di-spring. */
  smoothVh: MotionValue<number>
}

interface CrowPath {
  keys: number[]
  x: string[]
  y: string[]
  rotate: number[]
  scale: number[]
  opacity: number[]
}

interface CrowRest {
  x: string
  y: string
  rotate: number
  scale: number
  opacity: number
}

interface CrowSpec extends CrowPath {
  id: string
  near: boolean
  variant: 0 | 1
  sizeClass: string
  blur?: boolean
  flapMs: number
  delayMs: number
  /** Pose tenang saat animasi dimatikan / reduced motion (desktop). */
  rest: CrowRest
  /** Pose tenang untuk layar kecil. */
  restMobile?: CrowRest
  /** Jalur alternatif di mobile agar gagak melintas di area yang tidak tertutup scrim teks. */
  mobile?: CrowPath
}

const CROW_SPECS: CrowSpec[] = [
  {
    id: 'far-scout',
    near: false,
    variant: 0,
    sizeClass: 'w-[clamp(26px,2.8vw,40px)]',
    blur: true,
    keys: [0, 1.2, 2.8, 4.2, 5.2],
    x: ['72vw', '65vw', '56vw', '47vw', '40vw'],
    y: ['16vh', '24vh', '33vh', '42vh', '49vh'],
    rotate: [10, 2, -8, -14, -18],
    scale: [0.82, 0.9, 1.0, 1.08, 1.14],
    opacity: [0.5, 0.68, 0.64, 0.4, 0],
    flapMs: 760,
    delayMs: -140,
    rest: { x: '69vw', y: '22vh', rotate: -8, scale: 0.95, opacity: 0.42 },
    restMobile: { x: '66vw', y: '68vh', rotate: -8, scale: 0.9, opacity: 0.34 },
    mobile: {
      keys: [0, 0.45, 0.9, 1.25],
      x: ['66vw', '60vw', '52vw', '46vw'],
      y: ['62vh', '70vh', '78vh', '84vh'],
      rotate: [10, 2, -10, -16],
      scale: [0.82, 0.95, 1.06, 1.12],
      opacity: [0.4, 0.6, 0.38, 0],
    },
  },
  {
    id: 'far-drift',
    near: false,
    variant: 1,
    sizeClass: 'w-[clamp(22px,2.4vw,34px)]',
    blur: true,
    keys: [0, 1.4, 3.0, 4.6, 5.8],
    x: ['46vw', '53vw', '62vw', '71vw', '79vw'],
    y: ['13vh', '22vh', '33vh', '44vh', '53vh'],
    rotate: [-14, -6, 5, 13, 20],
    scale: [0.78, 0.86, 0.95, 1.04, 1.1],
    opacity: [0.38, 0.56, 0.58, 0.36, 0],
    flapMs: 860,
    delayMs: -360,
    rest: { x: '62vw', y: '18vh', rotate: 6, scale: 0.9, opacity: 0.35 },
    restMobile: { x: '58vw', y: '74vh', rotate: 6, scale: 0.86, opacity: 0.3 },
    mobile: {
      keys: [0, 0.5, 1.0, 1.35],
      x: ['46vw', '55vw', '65vw', '73vw'],
      y: ['60vh', '68vh', '76vh', '82vh'],
      rotate: [-14, -4, 8, 16],
      scale: [0.78, 0.88, 1.0, 1.06],
      opacity: [0.32, 0.52, 0.34, 0],
    },
  },
  {
    id: 'near-dive',
    near: true,
    variant: 0,
    sizeClass: 'w-[clamp(72px,7.4vw,110px)]',
    keys: [0, 0.7, 1.5, 2.4, 3.3, 4.0],
    x: ['82vw', '77vw', '69vw', '60vw', '51vw', '43vw'],
    y: ['15vh', '26vh', '40vh', '52vh', '62vh', '69vh'],
    rotate: [18, 10, -2, -13, -23, -29],
    scale: [0.72, 0.84, 0.98, 1.12, 1.24, 1.32],
    opacity: [0.58, 0.88, 0.97, 0.92, 0.58, 0],
    flapMs: 540,
    delayMs: -90,
    rest: { x: '72vw', y: '24vh', rotate: 10, scale: 0.95, opacity: 0.72 },
    restMobile: { x: '72vw', y: '72vh', rotate: 10, scale: 0.88, opacity: 0.64 },
    mobile: {
      keys: [0, 0.35, 0.7, 0.95, 1.2],
      x: ['78vw', '72vw', '65vw', '57vw', '49vw'],
      y: ['70vh', '75vh', '81vh', '86vh', '91vh'],
      rotate: [18, 8, -6, -18, -26],
      scale: [0.74, 0.86, 1.0, 1.12, 1.22],
      opacity: [0.62, 0.94, 0.92, 0.55, 0],
    },
  },
  {
    id: 'near-sweep',
    near: true,
    variant: 1,
    sizeClass: 'w-[clamp(60px,6.2vw,92px)]',
    keys: [0, 1.0, 2.0, 3.0, 4.0, 4.8],
    x: ['108vw', '96vw', '84vw', '72vw', '61vw', '53vw'],
    y: ['20vh', '26vh', '35vh', '45vh', '53vh', '57vh'],
    rotate: [-22, -14, -4, 5, 14, 18],
    scale: [0.8, 0.9, 1.0, 1.08, 1.16, 1.2],
    opacity: [0, 0.62, 0.92, 0.9, 0.5, 0],
    flapMs: 500,
    delayMs: -260,
    rest: { x: '82vw', y: '36vh', rotate: -8, scale: 0.92, opacity: 0.55 },
    restMobile: { x: '80vw', y: '80vh', rotate: -8, scale: 0.82, opacity: 0.46 },
    mobile: {
      keys: [0, 0.4, 0.75, 1.05, 1.3],
      x: ['104vw', '96vw', '86vw', '74vw', '64vw'],
      y: ['68vh', '73vh', '79vh', '85vh', '89vh'],
      rotate: [-20, -10, 2, 12, 18],
      scale: [0.82, 0.92, 1.02, 1.1, 1.16],
      opacity: [0, 0.64, 0.92, 0.58, 0],
    },
  },
  {
    id: 'near-glide',
    near: true,
    variant: 1,
    sizeClass: 'w-[clamp(50px,5vw,74px)]',
    keys: [0, 1.6, 3.0, 4.4, 5.4],
    x: ['86vw', '88vw', '82vw', '75vw', '66vw'],
    y: ['4vh', '13vh', '23vh', '33vh', '41vh'],
    rotate: [6, 2, -4, -10, -16],
    scale: [0.72, 0.8, 0.9, 1.0, 1.08],
    opacity: [0, 0.58, 0.84, 0.66, 0],
    flapMs: 620,
    delayMs: -420,
    rest: { x: '80vw', y: '22vh', rotate: 4, scale: 0.88, opacity: 0.5 },
    restMobile: { x: '80vw', y: '62vh', rotate: 4, scale: 0.8, opacity: 0.42 },
    mobile: {
      keys: [0, 0.4, 0.8, 1.1, 1.35],
      x: ['88vw', '88vw', '82vw', '74vw', '66vw'],
      y: ['60vh', '66vh', '73vh', '80vh', '86vh'],
      rotate: [6, 2, -4, -10, -15],
      scale: [0.72, 0.82, 0.92, 1.02, 1.08],
      opacity: [0, 0.58, 0.82, 0.5, 0],
    },
  },
]

interface SilhouettePaths {
  tail: string
  body: string
  backLight: string
  upperWing: string
  upperRim: string
  upperFeather: string
  lowerWing: string
  lowerRim: string
  lowerFeather: string
  eye: readonly [number, number]
}

const VARIANT_SOAR: SilhouettePaths = {
  tail: 'M 58 47 C 44 41 28 35 10 32 C 24 39 34 44 44 48 C 34 51 22 57 9 66 C 26 62 42 56 58 52 Z',
  body: 'M 50 45 C 58 39 72 35 88 38 C 98 40 104 43 108 46 L 132 50 L 108 54 C 103 59 95 63 84 64 C 70 65 58 61 50 53 C 48 50 48 47 50 45 Z',
  backLight: 'M 62 42 C 76 39 92 41 106 46',
  upperWing: 'M 84 44 C 80 32 66 16 44 5 C 46 15 50 25 56 34 C 62 40 72 43 84 47 Z',
  upperRim: 'M 44 5 C 66 16 80 32 84 44',
  upperFeather: 'M 74 42 C 66 32 56 22 48 15',
  lowerWing: 'M 80 51 C 70 59 54 71 34 82 C 44 72 50 63 56 55 C 64 52 72 51 80 51 Z',
  lowerRim: 'M 34 82 C 54 71 70 59 80 51',
  lowerFeather: 'M 72 56 C 64 62 52 70 42 76',
  eye: [101, 46],
}

const VARIANT_SPREAD: SilhouettePaths = {
  tail: 'M 58 48 C 44 43 26 39 8 38 C 22 44 34 47 44 49 C 34 53 22 59 10 68 C 26 64 42 58 58 53 Z',
  body: 'M 48 46 C 58 39 74 36 90 39 C 100 41 106 44 110 47 L 134 50 L 110 54 C 104 59 96 63 85 64 C 70 65 58 61 48 54 C 46 51 46 48 48 46 Z',
  backLight: 'M 60 43 C 76 40 92 42 108 47',
  upperWing: 'M 82 45 C 68 34 46 22 20 16 C 34 26 46 36 56 44 C 66 44 74 44 82 47 Z',
  upperRim: 'M 20 16 C 46 22 68 34 82 45',
  upperFeather: 'M 74 43 C 62 36 46 28 32 22',
  lowerWing: 'M 78 51 C 64 55 42 63 16 73 C 34 68 52 62 60 55 C 66 52 72 51 78 51 Z',
  lowerRim: 'M 16 73 C 42 63 64 55 78 51',
  lowerFeather: 'M 72 55 C 58 60 44 65 30 69',
  eye: [102, 46],
}

function CrowSilhouette({
  variant,
  near,
  delayMs,
}: {
  variant: 0 | 1
  near: boolean
  delayMs: number
}) {
  const paths = variant === 0 ? VARIANT_SOAR : VARIANT_SPREAD
  const amberRim = near ? 1 : 0.58
  const ashRim = near ? 0.7 : 0.36
  const outline = near ? 'rgba(226,214,208,0.44)' : 'rgba(200,190,185,0.25)'
  const wingOutline = near ? 'rgba(246,190,120,0.36)' : 'rgba(235,164,78,0.22)'
  const feather = near ? 'rgba(214,204,208,0.32)' : 'rgba(200,190,195,0.18)'

  return (
    <g>
      {/* Pendar tipis di belakang siluet agar tetap terbaca di langit gelap */}
      <ellipse
        cx="76"
        cy="47"
        rx="52"
        ry="23"
        fill="#F59E0B"
        opacity={near ? 0.2 : 0.1}
      />
      <ellipse
        cx="76"
        cy="47"
        rx="36"
        ry="14"
        fill="#EBA44E"
        opacity={near ? 0.16 : 0.07}
      />

      <path
        d={paths.tail}
        fill={near ? '#0b0911' : '#0c0a13'}
        stroke={outline}
        strokeWidth={near ? 0.9 : 0.7}
      />
      <path
        d={paths.body}
        fill={near ? '#06050a' : '#08070c'}
        stroke={outline}
        strokeWidth={near ? 1 : 0.8}
      />
      {near ? (
        <path
          d={paths.backLight}
          fill="none"
          stroke="#F59E0B"
          strokeOpacity={0.46}
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      ) : null}

      <g className="crow-wing crow-wing--upper" style={{ animationDelay: `${delayMs}ms` }}>
        <path
          d={paths.upperWing}
          fill={near ? '#0c0a13' : '#0b0912'}
          stroke={wingOutline}
          strokeWidth={near ? 0.9 : 0.7}
        />
        <path
          d={paths.upperFeather}
          fill="none"
          stroke={feather}
          strokeWidth={near ? 1.1 : 0.9}
          strokeLinecap="round"
        />
        <path
          d={paths.upperRim}
          fill="none"
          stroke="#F59E0B"
          strokeOpacity={amberRim}
          strokeWidth={near ? 2.2 : 1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <g className="crow-wing crow-wing--lower" style={{ animationDelay: `${delayMs}ms` }}>
        <path
          d={paths.lowerWing}
          fill={near ? '#130f1a' : '#0f0c17'}
          stroke={wingOutline}
          strokeWidth={near ? 0.9 : 0.7}
        />
        <path
          d={paths.lowerFeather}
          fill="none"
          stroke={feather}
          strokeWidth={near ? 1.1 : 0.9}
          strokeLinecap="round"
        />
        <path
          d={paths.lowerRim}
          fill="none"
          stroke="#C9C2BA"
          strokeOpacity={ashRim}
          strokeWidth={near ? 1.7 : 1.15}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {near ? (
        <circle cx={paths.eye[0]} cy={paths.eye[1]} r="1.9" fill="#F59E0B" opacity="0.96" />
      ) : null}
    </g>
  )
}

interface CrowItemProps {
  spec: CrowSpec
  active: boolean
  compact: boolean
  smoothVh: MotionValue<number>
  smoothVelocity: MotionValue<number>
}

function CrowItem({ spec, active, compact, smoothVh, smoothVelocity }: CrowItemProps) {
  const path = compact && spec.mobile ? spec.mobile : spec
  const rest = compact && spec.restMobile ? spec.restMobile : spec.rest

  const x = useTransform(smoothVh, path.keys, path.x)
  const y = useTransform(smoothVh, path.keys, path.y)
  const rotate = useTransform(smoothVh, path.keys, path.rotate)
  const scale = useTransform(smoothVh, path.keys, path.scale)
  const opacity = useTransform(smoothVh, path.keys, path.opacity)

  // Setelah Hero, gagak meredup bersama suasana agar tidak mengganggu teks section.
  const areaFade = useTransform(smoothVh, [0.95, 1.6], [1, 0.45])

  // Kecepatan scroll hanya sedikit membelokkan arah terbang (di-clamp oleh rentang).
  const bank = useTransform(smoothVelocity, [-2600, 0, 2600], [-4.5, 0, 4.5])
  const flapDuration = useTransform(smoothVelocity, [-2600, 0, 2600], [
    `${Math.round(spec.flapMs * 1.28)}ms`,
    `${spec.flapMs}ms`,
    `${Math.round(spec.flapMs * 0.72)}ms`,
  ])

  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const node = svgRef.current
    if (!node) return
    node.style.setProperty('--crow-flap-duration', `${spec.flapMs}ms`)
    if (!active) return
    const apply = (value: string) => node.style.setProperty('--crow-flap-duration', value)
    apply(flapDuration.get())
    return flapDuration.on('change', apply)
  }, [active, flapDuration, spec.flapMs])

  return (
    <motion.div
      data-crow={spec.id}
      data-depth={spec.near ? 'near' : 'far'}
      data-near={spec.near ? 'true' : 'false'}
      className={`absolute top-0 left-0 origin-center will-change-transform ${
        spec.sizeClass
      } ${spec.near ? 'z-[2]' : 'z-[1]'}`}
      style={active ? { x, y, opacity } : { x: rest.x, y: rest.y, opacity: rest.opacity }}
    >
      <motion.div
        className="origin-center will-change-transform"
        style={active ? { rotate, scale } : { rotate: rest.rotate, scale: rest.scale }}
      >
        <motion.div
          className="origin-center will-change-transform"
          style={active ? { rotate: bank } : { rotate: 0 }}
        >
          <motion.div style={active ? { opacity: areaFade } : undefined}>
            <svg
              ref={svgRef}
              viewBox="0 0 140 92"
              aria-hidden="true"
              focusable="false"
              className={`crow-svg block h-auto w-full overflow-visible ${spec.blur ? 'crow-far-blur' : ''}`}
            >
              <CrowSilhouette variant={spec.variant} near={spec.near} delayMs={spec.delayMs} />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

function useCompactViewport(): boolean {
  const [compact, setCompact] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)')
    const handleChange = (event: MediaQueryListEvent) => setCompact(event.matches)
    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [])

  return compact
}

export function CastleCrows({ active, scrollY, smoothVh }: CastleCrowsProps) {
  const velocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(velocity, { stiffness: 110, damping: 26, mass: 0.5 })
  const compact = useCompactViewport()

  return (
    <div
      aria-hidden="true"
      data-castle-crows=""
      className={`crow-layer pointer-events-none absolute inset-0 isolate overflow-hidden ${
        active ? 'is-active' : ''
      }`}
    >
      {CROW_SPECS.map((spec) => (
        <CrowItem
          key={spec.id}
          spec={spec}
          active={active}
          compact={compact}
          smoothVh={smoothVh}
          smoothVelocity={smoothVelocity}
        />
      ))}
    </div>
  )
}
