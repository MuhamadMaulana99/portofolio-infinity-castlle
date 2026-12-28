/** Konstanta & matematika bersama untuk latar "Infinity Castle — Endless Rooms". */

export const LOOP_SECONDS = 36
export const POSTER_TIME = 7.4
export const DEG = Math.PI / 180

export type QualityTier = 'low' | 'medium' | 'high'
export type RoomId = 'hall' | 'study' | 'library' | 'attic'
export type RoomVariant = 'large' | 'medium' | 'small'
export type GlowKind = 'warm' | 'gold' | 'crimson' | 'cool'
export type Keyframe = readonly [time: number, value: number]

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge0 === edge1) return value < edge0 ? 0 : 1
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

export function easeInOutQuad(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
}

/** Interpolasi keyframe [waktu, nilai] dengan easing lembut. */
export function track(
  time: number,
  keys: readonly Keyframe[],
  ease: (x: number) => number = easeInOutCubic,
): number {
  const first = keys[0]
  const last = keys[keys.length - 1]
  if (time <= first[0]) return first[1]
  if (time >= last[0]) return last[1]

  for (let i = 1; i < keys.length; i += 1) {
    const current = keys[i]
    if (time <= current[0]) {
      const previous = keys[i - 1]
      const span = current[0] - previous[0]
      const u = span <= 0 ? 1 : (time - previous[0]) / span
      return lerp(previous[1], current[1], ease(clamp01(u)))
    }
  }
  return last[1]
}

/** Gelombang naik-turun 0 → 1 → 0 pada rentang waktu tertentu. */
export function windowPulse(
  time: number,
  start: number,
  end: number,
  fadeIn = 1,
  fadeOut = 1,
): number {
  return smoothstep(start, start + fadeIn, time) * (1 - smoothstep(end - fadeOut, end, time))
}

export function wrap01(value: number): number {
  return ((value % 1) + 1) % 1
}

/** PRNG deterministik supaya pola bintang/partikel konsisten setiap render. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export interface QualityParams {
  tier: QualityTier
  dprCap: number
  maxSpriteDensity: number
  fps: number
  idleFps: number
  rooms: RoomId[]
  fogBack: number
  fogFront: number
  shafts: number
  embers: number
  skyLanterns: number
  /** Indeks tier (0 = paling bawah, 4 = paling atas) yang diberi lentera gantung. */
  lanternTiers: number[]
}

const QUALITY_ORDER: QualityTier[] = ['low', 'medium', 'high']

export const QUALITY_PARAMS: Record<QualityTier, QualityParams> = {
  high: {
    tier: 'high',
    dprCap: 1.75,
    maxSpriteDensity: 1.75,
    fps: 60,
    idleFps: 30,
    rooms: ['library', 'hall', 'study', 'attic'],
    fogBack: 7,
    fogFront: 4,
    shafts: 3,
    embers: 30,
    skyLanterns: 6,
    lanternTiers: [0, 1, 2, 3, 4],
  },
  medium: {
    tier: 'medium',
    dprCap: 1.5,
    maxSpriteDensity: 1.5,
    fps: 60,
    idleFps: 30,
    rooms: ['hall', 'study'],
    fogBack: 5,
    fogFront: 3,
    shafts: 2,
    embers: 18,
    skyLanterns: 4,
    lanternTiers: [1, 2, 3, 4],
  },
  low: {
    tier: 'low',
    dprCap: 1.25,
    maxSpriteDensity: 1.25,
    fps: 30,
    idleFps: 20,
    rooms: ['hall', 'study'],
    fogBack: 4,
    fogFront: 2,
    shafts: 1,
    embers: 10,
    skyLanterns: 2,
    lanternTiers: [2, 3],
  },
}

export function detectQuality(width: number): QualityTier {
  if (width < 768) return 'low'
  if (width < 1280) return 'medium'
  const coarse = window.matchMedia('(pointer: coarse)').matches
  const cores = navigator.hardwareConcurrency ?? 8
  if (coarse || cores <= 2) return 'medium'
  return 'high'
}

export function lowerQuality(tier: QualityTier): QualityTier {
  const index = QUALITY_ORDER.indexOf(tier)
  return QUALITY_ORDER[Math.max(0, index - 1)]
}

export function qualityRank(tier: QualityTier): number {
  return QUALITY_ORDER.indexOf(tier)
}

export function minQuality(a: QualityTier, b: QualityTier): QualityTier {
  return QUALITY_ORDER[Math.min(QUALITY_ORDER.indexOf(a), QUALITY_ORDER.indexOf(b))]
}

/* ------------------------------------------------------------------ */
/* Layout scene                                                        */
/* ------------------------------------------------------------------ */

export interface RoomHome {
  x: number
  y: number
}

export interface SceneLayout {
  W: number
  H: number
  mobile: boolean
  tablet: boolean
  scale: number
  towerX: number
  groundY: number
  rooms: Record<RoomId, RoomHome>
  showAttic: boolean
}

export function computeLayout(W: number, H: number): SceneLayout {
  const mobile = W < 768
  const tablet = W >= 768 && W < 1024

  let scale: number
  let towerX: number
  let groundY: number

  if (mobile) {
    scale = clamp(W / 560, 0.62, 0.8)
    towerX = W * 0.5
    groundY = H * 0.9
  } else if (tablet) {
    scale = clamp(W / 1000, 0.68, 0.92)
    towerX = W * 0.63
    groundY = H * 0.89
  } else {
    scale = clamp(Math.min(W / 1440, H / 900), 0.74, 1.12) * 0.94
    towerX = W * 0.675
    groundY = H * 0.865
  }

  const rooms: Record<RoomId, RoomHome> = mobile
    ? {
        hall: { x: towerX + 140 * scale, y: groundY - 535 * scale },
        study: { x: towerX + 112 * scale, y: groundY + 6 * scale },
        library: { x: towerX - 160 * scale, y: groundY - 620 * scale },
        attic: { x: towerX + 40 * scale, y: groundY - 720 * scale },
      }
    : {
        hall: { x: towerX + 255 * scale, y: groundY - 565 * scale },
        study: { x: towerX + 292 * scale, y: groundY - 255 * scale },
        library: { x: towerX - 285 * scale, y: groundY - 605 * scale },
        attic: { x: towerX + 70 * scale, y: groundY - 735 * scale },
      }

  return {
    W,
    H,
    mobile,
    tablet,
    scale,
    towerX,
    groundY,
    rooms,
    showAttic: !mobile && W >= 1560,
  }
}
