/**
 * Mesin latar "Infinity Castle — Endless Rooms".
 *
 * Canvas 2D, 36 detik loop, tanpa dependency tambahan:
 *  - Lansekap 2.5D: menara utama, dua menara samping, jembatan, empat ruang shoji.
 *  - Fase: Lantai Terbuka → Ruang Bergeser → Gravitasi Terbalik → Kembali ke Poros.
 *  - Kualitas adaptif (high/medium/low) + pause saat tab tersembunyi.
 */

import {
  DEG,
  LOOP_SECONDS,
  POSTER_TIME,
  QUALITY_PARAMS,
  clamp,
  clamp01,
  computeLayout,
  detectQuality,
  lowerQuality,
  minQuality,
  seededRandom,
  smoothstep,
  track,
  windowPulse,
  wrap01,
} from './scene'
import type {
  GlowKind,
  Keyframe,
  QualityParams,
  QualityTier,
  RoomId,
  RoomVariant,
  SceneLayout,
} from './scene'
import {
  TOWER_ANCHOR_Y,
  TOWER_SPIRE_BASE,
  TOWER_SPIRE_TOP,
  buildSpriteSet,
} from './sprites'
import type { Sprite, SpriteSet } from './sprites'

const TAU = Math.PI * 2

type MotionKey = 'x' | 'y' | 'rot' | 'scale' | 'open' | 'alpha'
type MotionTracks = Record<MotionKey, readonly Keyframe[]>
type TransformTracks = Record<'x' | 'y' | 'rot', readonly Keyframe[]>

const ROOM_VARIANTS: Record<RoomId, RoomVariant> = {
  hall: 'large',
  study: 'medium',
  library: 'medium',
  attic: 'small',
}

const ROOM_BASE_SCALE: Record<RoomId, number> = {
  hall: 0.9,
  study: 0.9,
  library: 0.82,
  attic: 0.8,
}

const ROOM_TRACKS: Record<RoomId, MotionTracks> = {
  hall: {
    x: [
      [0, 26], [6, 0], [9, 10], [13, -70], [17, -28], [20, 10], [25, 95], [29, 60], [33, 8], [36, 26],
    ],
    y: [
      [0, 18], [6, 0], [9, 0], [13, 90], [17, 40], [20, -8], [25, 140], [29, 110], [33, 6], [36, 18],
    ],
    rot: [
      [0, 8], [6, 8], [10, -4], [16, -2], [20, 0], [25, 180], [29, 180], [34, 368], [36, 368],
    ],
    scale: [[0, 0.94], [6, 1], [20, 1], [25, 0.9], [31, 0.98], [36, 0.94]],
    open: [
      [0, 0.2], [5, 0.35], [7.4, 0.52], [9, 0.8], [11, 0.25], [14, 0.9], [17, 0.3],
      [20, 0.85], [22, 0.5], [25, 1], [28, 0.6], [31, 0.25], [33.5, 0.75], [36, 0.2],
    ],
    alpha: [[0, 0.7], [6, 1], [34, 1], [36, 0.7]],
  },
  study: {
    x: [
      [0, 16], [7, 0], [11, -46], [15, -46], [19, -12], [23, 8], [26, 28], [30, 20], [34, 8], [36, 16],
    ],
    y: [
      [0, 22], [7, 0], [11, -38], [15, 8], [19, 14], [23, -34], [26, -78], [30, -50], [34, -4], [36, 22],
    ],
    rot: [
      [0, -6], [7, -4], [11, 7], [15, 2], [19, 0], [24, -90], [28, -90], [34, -6], [36, -6],
    ],
    scale: [[0, 0.9], [7, 0.94], [20, 0.94], [25, 0.86], [31, 0.93], [36, 0.9]],
    open: [
      [0, 0.25], [5, 0.4], [7.4, 0.6], [10, 0.25], [13, 0.88], [16, 0.3], [19, 0.9],
      [22, 0.45], [25, 0.95], [28, 0.5], [31, 0.2], [34, 0.75], [36, 0.25],
    ],
    alpha: [[0, 0.7], [7, 0.96], [34, 0.96], [36, 0.7]],
  },
  library: {
    x: [
      [0, -10], [6, 0], [11, 26], [15, 10], [19, 0], [24, -26], [28, 8], [33, 0], [36, -10],
    ],
    y: [
      [0, 26], [6, 0], [11, -18], [15, 14], [19, 0], [24, -60], [28, 50], [33, 0], [36, 26],
    ],
    rot: [
      [0, -8], [6, -6], [11, 5], [16, 0], [20, 0], [24, 180], [29, 180], [34, 352], [36, 352],
    ],
    scale: [[0, 0.9], [6, 0.94], [20, 0.94], [25, 0.86], [31, 0.93], [36, 0.9]],
    open: [
      [0, 0.3], [5, 0.45], [7.4, 0.6], [10, 0.3], [13, 0.85], [16, 0.35], [19, 0.85],
      [22, 0.55], [25, 0.9], [28, 0.4], [31, 0.85], [33.5, 0.5], [36, 0.3],
    ],
    alpha: [[0, 0.55], [6, 0.88], [34, 0.88], [36, 0.55]],
  },
  attic: {
    x: [[0, 10], [8, 0], [13, 40], [18, 60], [22, 20], [26, -10], [31, 10], [36, 10]],
    y: [[0, 18], [8, 0], [14, -24], [20, 26], [26, -18], [32, 0], [36, 18]],
    rot: [[0, 10], [8, 8], [14, -6], [20, -18], [26, 6], [32, 8], [36, 10]],
    scale: [[0, 0.62], [8, 0.68], [24, 0.66], [36, 0.62]],
    open: [
      [0, 0.15], [4, 0.6], [7.4, 0.45], [10, 0.2], [13, 0.85], [16, 0.3], [19, 0.85],
      [22, 0.5], [25, 0.2], [28, 0.75], [31, 0.3], [34, 0.7], [36, 0.15],
    ],
    alpha: [[0, 0.45], [6, 0.8], [34, 0.8], [36, 0.45]],
  },
}

/** Indeks 0 = tier bawah, 4 = tier paling atas. */
const TIER_TRACKS: TransformTracks[] = [
  {
    x: [[0, 0], [36, 0]],
    y: [[0, 0], [36, 0]],
    rot: [[0, 0], [36, 0]],
  },
  {
    x: [[0, 0], [8, 0], [13, -24], [17, 12], [20, 0], [25, 18], [30, -12], [34, 0], [36, 0]],
    y: [[0, 4], [5, 0], [19, 0], [23, 7], [27, -3], [33, 0], [36, 4]],
    rot: [[0, 0], [10, 0], [14, 2.2], [17, -1.4], [20, 0], [25, 2.6], [30, -1.8], [35, 0], [36, 0]],
  },
  {
    x: [[0, 0], [7, 0], [12, 16], [16, -9], [19, 0], [24, -16], [29, 11], [33, 0], [36, 0]],
    y: [[0, 8], [5, 0], [19, 0], [23, 13], [28, -7], [33, 0], [36, 8]],
    rot: [[0, 0], [9, 0], [13, 2.8], [16, -1.8], [19, 0], [24, -4.2], [29, 3.4], [34, 0], [36, 0]],
  },
  {
    x: [[0, 0], [7, 0], [11, -20], [15, 7], [19, 0], [24, 24], [28, -9], [33, 0], [36, 0]],
    y: [[0, 12], [4, 0], [19, 0], [23, -34], [27, -10], [32, 0], [36, 12]],
    rot: [[0, 0], [9, 0], [13, -3.6], [16, 1.8], [19, 0], [24, 5.2], [28, -3], [33, 0], [36, 0]],
  },
  {
    x: [[0, 0], [6, 0], [11, 11], [16, -7], [20, 0], [24, -20], [28, 9], [33, 0], [36, 0]],
    y: [[0, 16], [4, 0], [19, 0], [23, -28], [27, -11], [32, 0], [36, 16]],
    rot: [[0, 0], [8, 0], [12, 3.4], [16, -1.8], [20, 0], [24, -6.4], [28, 4.4], [33, 0], [36, 0]],
  },
]

const SIDE_TRACKS: Record<'left' | 'right', TransformTracks> = {
  left: {
    x: [[0, 0], [7, 0], [11, -26], [15, -11], [20, 0], [24, -34], [28, -15], [33, 0], [36, 0]],
    y: [[0, 10], [5, 0], [20, 0], [24, -24], [28, 8], [33, 0], [36, 10]],
    rot: [[0, 0], [7, 0], [12, -2.4], [16, 1.4], [20, 0], [24, 3.6], [29, -2], [34, 0], [36, 0]],
  },
  right: {
    x: [[0, 0], [8, 0], [12, 26], [16, 10], [20, 0], [24, 34], [29, 14], [33, 0], [36, 0]],
    y: [[0, 12], [6, 0], [20, 0], [24, -30], [29, 6], [34, 0], [36, 12]],
    rot: [[0, 0], [8, 0], [13, 2.2], [17, -1.4], [20, 0], [24, -4.4], [29, 2.2], [34, 0], [36, 0]],
  },
}

interface EmberSeed {
  x: number
  y: number
  size: number
  speed: number
  swayAmp: number
  swaySpeed: number
  phase: number
  crimson: boolean
  twinkle: number
}

interface StarSeed {
  x: number
  y: number
  size: number
  phase: number
  speed: number
  alpha: number
  warm: boolean
}

/** Nilai kamera yang diturunkan dari posisi scroll (sudah di-smoothing). */
interface ScrollDrive {
  vh: number
  fall: number
  energy: number
  pulse: number
  velocity: number
  rotZ: number
  rotY: number
  rotX: number
  zoom: number
}

const ZERO_DRIVE: ScrollDrive = {
  vh: 0,
  fall: 0,
  energy: 0,
  pulse: 0,
  velocity: 0,
  rotZ: 0,
  rotY: 0,
  rotX: 0,
  zoom: 1,
}

export class InfinityCastleEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private W = 1
  private H = 1
  private dpr = 1
  private density = 0
  private quality: QualityTier = 'high'
  private maxQuality: QualityTier | null = null
  private params: QualityParams = QUALITY_PARAMS.high
  private layout: SceneLayout = computeLayout(1, 1)
  private sprites!: SpriteSet
  private bgGradient: CanvasGradient | null = null
  private bottomGradient: CanvasGradient | null = null

  private active = false
  private destroyed = false
  private raf = 0
  private resizeRaf = 0
  private lastTimestamp = 0
  private elapsed = 0
  private frozenTime: number | null = null

  private pointerTargetX = 0
  private pointerTargetY = 0
  private pointerX = 0
  private pointerY = 0

  /** Posisi scroll dalam satuan tinggi viewport (1 = 1 layar). */
  private scrollTargetVh = 0
  private scrollVh = 0
  private prevScrollVh = 0
  private scrollVelocity = 0
  private drive: ScrollDrive = ZERO_DRIVE

  private embers: EmberSeed[] = []
  private stars: StarSeed[] = []

  private frameCostSum = 0
  private frameCostCount = 0
  private downgradeCooldown = 0

  private resizeObserver: ResizeObserver | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) throw new Error('Canvas 2D tidak tersedia di browser ini.')
    this.ctx = ctx
    this.resize(true)
    this.attach()
  }

  /* ------------------------------------------------------------------ */
  /* Siklus hidup                                                        */
  /* ------------------------------------------------------------------ */

  /** Dipanggil dari MotionValue scrollY (px) di komponen React. */
  setScroll(scrollY: number, viewportHeight: number): void {
    this.scrollTargetVh = Math.max(0, scrollY / Math.max(1, viewportHeight))
  }

  setActive(active: boolean): void {
    if (this.destroyed || this.active === active) return
    this.active = active

    if (active) {
      this.elapsed = 0
      this.scrollVh = this.scrollTargetVh
      this.prevScrollVh = this.scrollVh
      this.scrollVelocity = 0
      this.lastTimestamp = performance.now()
      this.frozenTime = null
      this.resumeLoop()
    } else {
      this.cancelLoop()
      this.frozenTime = null
      this.scrollVelocity = 0
      this.drive = ZERO_DRIVE
      this.drawPoster()
    }
  }

  destroy(): void {
    if (this.destroyed) return
    this.destroyed = true
    this.active = false
    this.cancelLoop()
    if (this.resizeRaf) cancelAnimationFrame(this.resizeRaf)
    this.resizeObserver?.disconnect()
    window.removeEventListener('resize', this.handleResize)
    window.removeEventListener('pointermove', this.handlePointerMove)
    document.removeEventListener('visibilitychange', this.handleVisibility)
  }

  /** Untuk pengujian visual di mode development: bekukan waktu pada detik tertentu. */
  debugFreeze(time: number | null): void {
    this.frozenTime = time
    if (time !== null) {
      this.elapsed = time
      this.renderFrame(time)
    }
  }

  private attach(): void {
    this.resizeObserver = new ResizeObserver(() => this.scheduleResize())
    this.resizeObserver.observe(this.canvas)
    window.addEventListener('resize', this.handleResize)
    window.addEventListener('pointermove', this.handlePointerMove, { passive: true })
    document.addEventListener('visibilitychange', this.handleVisibility)
  }

  private resumeLoop(): void {
    if (this.destroyed || !this.active || document.hidden || this.raf !== 0) return
    this.lastTimestamp = performance.now()
    this.raf = requestAnimationFrame(this.frame)
  }

  private cancelLoop(): void {
    if (this.raf !== 0) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
  }

  private frame = (now: number): void => {
    this.raf = 0
    if (this.destroyed || !this.active || document.hidden) return

    const targetFps = this.scrollTargetVh > 0.55 ? this.params.idleFps : this.params.fps
    const interval = 1000 / targetFps

    if (now - this.lastTimestamp >= interval - 2) {
      const dt = clamp((now - this.lastTimestamp) / 1000, 0.001, 0.12)
      this.lastTimestamp = now

      // Spring kritis untuk posisi scroll + kecepatan yang dihaluskan.
      this.prevScrollVh = this.scrollVh
      const follow = 1 - Math.exp(-dt * 6.5)
      this.scrollVh += (this.scrollTargetVh - this.scrollVh) * follow
      const instantVelocity = (this.scrollVh - this.prevScrollVh) / dt
      this.scrollVelocity += (instantVelocity - this.scrollVelocity) * (1 - Math.exp(-dt * 6))

      if (this.frozenTime === null) {
        this.elapsed = (this.elapsed + dt) % LOOP_SECONDS
      }
      const start = performance.now()
      this.renderFrame(this.frozenTime ?? this.elapsed)
      this.trackCost(performance.now() - start)
    }

    this.raf = requestAnimationFrame(this.frame)
  }

  private computeDrive(time: number): ScrollDrive {
    const vh = clamp(this.scrollVh, 0, 14)
    const fall = 1 - Math.exp(-vh * 0.56)
    const energy = clamp01(fall)
    const pulse = 0.5 + 0.5 * Math.sin(time * 1.7 + vh * 1.35)
    const velocity = clamp(this.scrollVelocity, -3.5, 3.5)
    return {
      vh,
      fall,
      energy,
      pulse,
      velocity,
      rotZ: 6.4 * Math.tanh(vh * 0.42) + velocity * 0.9,
      rotY: 4.6 * Math.tanh(vh * 0.3),
      rotX: -2.6 * Math.tanh(vh * 0.26),
      zoom: 1 + 0.085 * fall,
    }
  }

  private warmBoost(): number {
    return 1 + 0.3 * this.drive.energy + 0.09 * this.drive.pulse * this.drive.energy
  }

  private crimsonBoost(): number {
    return 1 + 0.95 * this.drive.energy + 0.16 * this.drive.pulse * this.drive.energy
  }

  /** Rotasi Z + foreshortening sumbu X/Y untuk efek ruang berputar 2.5D. */
  private applyCastleCamera(ctx: CanvasRenderingContext2D, drive: ScrollDrive): void {
    const L = this.layout
    const s = L.scale
    const pivotX = L.towerX
    const pivotY = L.groundY - 315 * s
    const tiltY = drive.rotY * DEG
    const tiltX = drive.rotX * DEG

    ctx.translate(pivotX, pivotY)
    ctx.rotate(drive.rotZ * DEG)
    ctx.transform(
      Math.cos(tiltY) * drive.zoom,
      -Math.sin(tiltX) * drive.zoom * 0.45,
      Math.sin(tiltY) * 0.22,
      Math.cos(tiltX) * drive.zoom,
      0,
      0,
    )
    ctx.translate(-pivotX, -pivotY)
  }

  private trackCost(cost: number): void {
    if (this.downgradeCooldown > 0) {
      this.downgradeCooldown -= 1
      return
    }
    this.frameCostSum += cost
    this.frameCostCount += 1
    if (this.frameCostCount < 36) return

    const average = this.frameCostSum / this.frameCostCount
    this.frameCostSum = 0
    this.frameCostCount = 0

    const budget = (1000 / this.params.fps) * 0.72
    if (average > budget && this.quality !== 'low') {
      const next = lowerQuality(this.quality)
      this.maxQuality = this.maxQuality ? minQuality(this.maxQuality, next) : next
      this.downgradeCooldown = 90
      this.resize(true)
    }
  }

  /* ------------------------------------------------------------------ */
  /* Event & ukuran                                                      */
  /* ------------------------------------------------------------------ */

  private scheduleResize(): void {
    if (this.resizeRaf !== 0 || this.destroyed) return
    this.resizeRaf = requestAnimationFrame(() => {
      this.resizeRaf = 0
      this.resize()
    })
  }

  private handleResize = (): void => {
    this.scheduleResize()
  }

  private handlePointerMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    this.pointerTargetX = clamp((event.clientX / Math.max(1, this.W)) * 2 - 1, -1, 1)
    this.pointerTargetY = clamp((event.clientY / Math.max(1, this.H)) * 2 - 1, -1, 1)
  }

  private handleVisibility = (): void => {
    if (document.hidden) {
      this.cancelLoop()
    } else if (this.active) {
      this.lastTimestamp = performance.now()
      this.resumeLoop()
    }
  }

  private resize(force = false): void {
    if (this.destroyed) return

    const W = Math.max(1, this.canvas.clientWidth || window.innerWidth)
    const H = Math.max(1, this.canvas.clientHeight || window.innerHeight)
    const rawDpr = window.devicePixelRatio || 1

    const detected = detectQuality(W)
    const tier = this.maxQuality ? minQuality(detected, this.maxQuality) : detected
    const params = QUALITY_PARAMS[tier]
    const dpr = Math.min(rawDpr, params.dprCap)
    const layout = computeLayout(W, H)
    const density =
      Math.round(clamp(layout.scale * dpr, 1, params.maxSpriteDensity) * 20) / 20

    const spriteChanged =
      force || !this.sprites || tier !== this.quality || Math.abs(density - this.density) > 0.06

    this.W = W
    this.H = H
    this.dpr = dpr
    this.quality = tier
    this.params = params
    this.layout = layout

    if (spriteChanged) {
      this.density = density
      this.sprites = buildSpriteSet(density)
      this.seedEmbers()
    }
    if (spriteChanged || !this.stars.length) this.seedStars()

    const pixelW = Math.max(1, Math.round(W * dpr))
    const pixelH = Math.max(1, Math.round(H * dpr))
    if (this.canvas.width !== pixelW || this.canvas.height !== pixelH) {
      this.canvas.width = pixelW
      this.canvas.height = pixelH
    }

    this.bgGradient = this.ctx.createLinearGradient(0, 0, 0, H)
    this.bgGradient.addColorStop(0, '#06050c')
    this.bgGradient.addColorStop(0.42, '#0b0714')
    this.bgGradient.addColorStop(0.76, '#140b16')
    this.bgGradient.addColorStop(1, '#1a0e17')

    const fadeStart = Math.max(0, layout.groundY - 30 * layout.scale)
    this.bottomGradient = this.ctx.createLinearGradient(0, fadeStart, 0, H)
    this.bottomGradient.addColorStop(0, 'rgba(8,5,13,0)')
    this.bottomGradient.addColorStop(1, 'rgba(8,5,13,0.82)')

    if (!this.active) {
      this.drawPoster()
    }
  }

  private seedEmbers(): void {
    const count = this.params.embers
    const rng = seededRandom(911 + count * 7)
    this.embers = Array.from({ length: count }, (_, index) => ({
      x: rng(),
      y: rng(),
      size: 0.55 + rng() * 0.95,
      speed: rng() < 0.4 ? 2 : 1,
      swayAmp: 10 + rng() * 26,
      swaySpeed: 0.35 + rng() * 0.9,
      phase: index * 1.73 + rng() * TAU,
      crimson: rng() < 0.22,
      twinkle: 2.4 + rng() * 4.6,
    }))
  }

  private seedStars(): void {
    const count = this.quality === 'high' ? 38 : this.quality === 'medium' ? 24 : 14
    const rng = seededRandom(733)
    this.stars = Array.from({ length: count }, (_, index) => ({
      x: rng(),
      y: rng() * 0.62,
      size: 0.8 + rng() * 1.6,
      phase: index * 1.9 + rng() * TAU,
      speed: 0.7 + rng() * 1.8,
      alpha: 0.25 + rng() * 0.55,
      warm: rng() < 0.35,
    }))
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  private drawPoster(): void {
    if (!this.sprites) return
    this.renderFrame(POSTER_TIME, true)
  }

  private renderFrame(t: number, poster = false): void {
    const { ctx, W, H, layout: L, sprites } = this
    const s = L.scale
    const drive = poster ? ZERO_DRIVE : this.computeDrive(t)
    this.drive = drive

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'

    if (!poster && this.frozenTime === null) {
      this.pointerX += (this.pointerTargetX - this.pointerX) * 0.055
      this.pointerY += (this.pointerTargetY - this.pointerY) * 0.055
    }
    const px = poster ? 0 : this.pointerX
    const py = poster ? 0 : this.pointerY

    const wipe = poster
      ? 0
      : Math.max(
          smoothstep(LOOP_SECONDS - 1.6, LOOP_SECONDS, t),
          1 - smoothstep(0, 1.1, t),
        )
    const archAlpha = poster ? 1 : 1 - wipe
    const inversion = poster ? 0 : windowPulse(t, 19.2, 25.4, 1.7, 1.8)
    const flash = poster ? 0 : windowPulse(t, 20.1, 22.2, 0.35, 1.5)
    const shift = poster ? 0 : windowPulse(t, 8, 16.5, 1.5, 1.5)
    const loopPhase = (t / LOOP_SECONDS) * TAU
    const warm = this.warmBoost()
    const crimson = this.crimsonBoost()

    /* ---------- Langit & atmosfer ---------- */
    ctx.fillStyle = this.bgGradient ?? '#07050c'
    ctx.fillRect(0, 0, W, H)

    this.glow('cool', W * 0.2, H * 0.22, Math.max(W, H) * 0.52, Math.max(W, H) * 0.44, 0.15 + 0.02 * Math.sin(loopPhase * 2) + 0.03 * drive.energy)
    this.glow(
      'warm',
      L.towerX - px * 5 * s,
      L.groundY - 250 * s,
      640 * s,
      430 * s,
      (0.16 + inversion * 0.05 + flash * 0.07) * (0.8 + 0.2 * archAlpha) * (1 + 0.2 * drive.energy + 0.06 * drive.pulse * drive.energy),
    )
    this.glow(
      'crimson',
      L.towerX,
      L.groundY - 390 * s,
      520 * s,
      480 * s,
      (0.09 + inversion * 0.13 + flash * 0.06) * crimson,
    )
    this.glow(
      'warm',
      L.towerX,
      L.groundY + 22 * s,
      520 * s,
      130 * s,
      (0.11 + 0.02 * Math.sin(loopPhase * 3)) * warm,
    )

    this.drawStars(t, archAlpha)

    /* ---------- Bulan & berkas cahaya ---------- */
    const moonX = L.towerX + (52 - px * 8 - drive.fall * 10) * s
    const moonY = L.groundY - (535 - Math.sin(loopPhase * 2) * 4 + drive.fall * 16) * s
    const moonSize = 360 * s * 0.98
    this.glow(
      'gold',
      moonX,
      moonY,
      300 * s,
      300 * s,
      (0.26 + 0.05 * Math.sin(loopPhase * 3) + inversion * 0.08 + flash * 0.12) * (0.55 + 0.45 * archAlpha) * (1 + 0.18 * drive.energy + 0.06 * drive.pulse * drive.energy),
    )
    this.additive(
      sprites.moon,
      moonX - moonSize / 2,
      moonY - moonSize / 2,
      moonSize,
      moonSize,
      (0.72 + inversion * 0.1) * (0.65 + 0.35 * archAlpha) * (1 + 0.06 * drive.energy),
    )

    this.drawShafts(t, moonX, moonY, s, archAlpha, inversion, flash, px)

    /* ---------- Kabut belakang ---------- */
    this.drawFog(t, false, s, px, inversion, poster)

    /* ---------- Arsitektur (di bawah kamera scroll-driven) ---------- */
    ctx.save()
    this.applyCastleCamera(ctx, drive)

    const leftMotion = this.transformAt('left', t)
    const rightMotion = this.transformAt('right', t)
    this.drawSideTower('left', t, archAlpha, px, py)
    this.drawSideTower('right', t, archAlpha, px, py)
    this.drawBridges(t, archAlpha, inversion, shift, px, py, leftMotion, rightMotion, s)

    this.drawRoom('library', t, archAlpha, inversion, px, py)
    this.drawTower(t, archAlpha, inversion, flash, px, py, loopPhase)
    this.drawRoom('hall', t, archAlpha, inversion, px, py)
    this.drawRoom('study', t, archAlpha, inversion, px, py)
    this.drawRoom('attic', t, archAlpha, inversion, px, py)

    ctx.restore()

    /* ---------- Lentera langit, kabut depan, bara ---------- */
    this.drawSkyLanterns(t, archAlpha, inversion, px, s)
    this.drawFog(t, true, s, px, inversion, poster)
    this.drawEmbers(t, s, archAlpha, inversion, px)

    /* ---------- Transisi kabut loop ---------- */
    if (wipe > 0.002) {
      ctx.save()
      ctx.globalAlpha = 0.62 * wipe
      ctx.fillStyle = '#090611'
      ctx.fillRect(0, 0, W, H)
      ctx.restore()

      this.glow('cool', W * 0.5, H * 0.56, W * 0.62, H * 0.48, 0.3 * wipe)
      for (let i = 0; i < 3; i += 1) {
        const fw = W * 0.9
        const fh = fw * (sprites.fogCool.h / sprites.fogCool.w) * 1.15
        ctx.save()
        ctx.globalAlpha = 0.8 * wipe
        ctx.drawImage(
          (i % 2 === 0 ? sprites.fogCool : sprites.fogWarm).canvas,
          W * (0.08 + i * 0.26) - fw / 2,
          H * (0.48 + i * 0.1) - fh / 2,
          fw,
          fh,
        )
        ctx.restore()
      }
    }

    /* ---------- Bloom saat gravitasi terbalik ---------- */
    if (flash > 0.002) {
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.fillStyle = `rgba(255,136,70,${(0.055 * flash).toFixed(4)})`
      ctx.fillRect(0, 0, W, H)
      ctx.restore()
      this.glow('crimson', L.towerX, L.groundY - 420 * s, 600 * s, 460 * s, 0.16 * flash)
    }

    /* ---------- Fade bawah ---------- */
    if (this.bottomGradient) {
      ctx.save()
      ctx.fillStyle = this.bottomGradient
      ctx.fillRect(0, L.groundY - 30 * s, W, H - (L.groundY - 30 * s))
      ctx.restore()
    }
  }

  /* ------------------------------------------------------------------ */
  /* Helper gambar                                                       */
  /* ------------------------------------------------------------------ */

  private glow(kind: GlowKind, x: number, y: number, rx: number, ry: number, alpha: number): void {
    if (alpha <= 0.002) return
    const { ctx, sprites } = this
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp01(alpha)
    ctx.drawImage(sprites.glows[kind].canvas, x - rx, y - ry, rx * 2, ry * 2)
    ctx.restore()
  }

  private drawStars(t: number, archAlpha: number): void {
    const { ctx, W, H } = this
    for (const star of this.stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(t * 0.6 * star.speed + star.phase)
      const alpha = star.alpha * twinkle * (0.4 + 0.6 * archAlpha)
      if (alpha < 0.03) continue
      const x = star.x * W
      const y = star.y * H
      ctx.fillStyle = star.warm
        ? `rgba(255,220,170,${alpha.toFixed(3)})`
        : `rgba(212,202,255,${(alpha * 0.82).toFixed(3)})`
      ctx.beginPath()
      ctx.arc(x, y, star.size * 0.62, 0, TAU)
      ctx.fill()
    }
  }

  private additive(sprite: Sprite, x: number, y: number, w: number, h: number, alpha: number): void {
    if (alpha <= 0.002) return
    const { ctx } = this
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = clamp01(alpha)
    ctx.drawImage(sprite.canvas, x, y, w, h)
    ctx.restore()
  }

  private transformAt(side: 'left' | 'right', t: number): { x: number; y: number; rot: number } {
    const tracks = SIDE_TRACKS[side]
    return {
      x: track(t, tracks.x),
      y: track(t, tracks.y),
      rot: track(t, tracks.rot),
    }
  }

  /* ------------------------------------------------------------------ */
  /* Berkas cahaya                                                       */
  /* ------------------------------------------------------------------ */

  private drawShafts(
    t: number,
    moonX: number,
    moonY: number,
    s: number,
    archAlpha: number,
    inversion: number,
    flash: number,
    px: number,
  ): void {
    const { ctx, sprites, params } = this
    const loopPhase = (t / LOOP_SECONDS) * TAU
    const baseAngles = [-0.36, 0.06, 0.42]
    const count = params.shafts
    const drive = this.drive

    for (let i = 0; i < count; i += 1) {
      const w = (300 + i * 36) * s
      const h = (640 + i * 48) * s
      const pivotX = moonX - 28 * s + i * 32 * s + px * 4 * s + drive.fall * 6 * s
      const pivotY = moonY - 46 * s
      const angle =
        baseAngles[i % baseAngles.length] +
        Math.sin(loopPhase + i * 1.9) * 0.06 +
        inversion * (i - 1) * 0.045 +
        drive.rotZ * 0.01 +
        drive.velocity * 0.004
      const alpha =
        (0.32 + 0.08 * Math.sin(loopPhase * 2 + i * 2.2)) *
        (1 + flash * 0.55) *
        (0.4 + 0.6 * archAlpha) *
        (1 + 0.24 * drive.energy + 0.1 * drive.pulse * drive.energy)

      ctx.save()
      ctx.translate(pivotX, pivotY)
      ctx.rotate(angle)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = clamp01(alpha)
      ctx.drawImage(sprites.beam.canvas, -w / 2, 0, w, h)
      ctx.restore()
    }
  }

  /* ------------------------------------------------------------------ */
  /* Kabut                                                               */
  /* ------------------------------------------------------------------ */

  private drawFog(
    t: number,
    front: boolean,
    s: number,
    px: number,
    inversion: number,
    poster: boolean,
  ): void {
    const { ctx, sprites, params, layout: L } = this
    const W = this.W
    const H = this.H
    const count = front ? params.fogFront : params.fogBack
    if (count <= 0) return
    const phase = poster ? 0.35 : (t / LOOP_SECONDS) % 1
    const drive = this.drive
    const warmFog = sprites.fogWarm
    const crimsonFog = sprites.fogCrimson

    for (let i = 0; i < count; i += 1) {
      const sprite = i % 2 === 0 ? sprites.fogCool : warmFog
      const cycles = (i % 3 === 0 ? 2 : 1) * (front ? -1 : 1)
      const u = wrap01(i / count + phase * cycles + (front ? 0.37 : 0) + i * 0.061)
      const x = (-0.25 + u * 1.5) * W + px * (front ? 26 : 10) * s + drive.rotZ * (front ? 6 : 4) * s
      const baseY = front ? H * 0.94 : L.groundY - (8 + (i % 3) * 26) * s
      const y =
        baseY +
        Math.sin((t / LOOP_SECONDS) * TAU * 2 + i * 1.9) * (front ? 9 : 5) * s -
        inversion * (front ? 0 : 6) * s -
        drive.fall * (front ? 9 : 17) * s
      const fw = (front ? 370 : 288) * s * (1 + (i % 3) * 0.16)
      const fh = fw * (sprite.h / sprite.w) * (front ? 1.02 : 0.95)
      const alpha =
        (front ? 0.72 : 0.56) *
        (0.82 + 0.18 * Math.sin((t / LOOP_SECONDS) * TAU * 2 + i)) *
        (1 + 0.2 * drive.energy)
      const wobble = Math.sin((t / LOOP_SECONDS) * TAU + i * 2.1) * 0.08

      ctx.save()
      ctx.globalAlpha = clamp01(alpha)
      ctx.translate(x, y)
      ctx.rotate(wobble)
      ctx.drawImage(sprite.canvas, -fw / 2, -fh / 2, fw, fh)
      ctx.restore()

      // Kabut merah-tua (#7F1D1D / #991B1B) muncul bertahap mengikuti kedalaman scroll.
      if (sprite === warmFog && i % 4 === 1 && drive.energy > 0.01) {
        const crimsonAlpha = clamp01(alpha * drive.energy * (0.85 + 0.15 * drive.pulse))
        ctx.save()
        ctx.globalAlpha = crimsonAlpha
        ctx.translate(x + fw * 0.08, y - fh * 0.05)
        ctx.rotate(wobble * 0.6)
        ctx.drawImage(crimsonFog.canvas, -fw * 0.58, -fh * 0.54, fw * 1.16, fh * 1.08)
        ctx.restore()
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Menara samping & jembatan                                           */
  /* ------------------------------------------------------------------ */

  private drawSideTower(
    side: 'left' | 'right',
    t: number,
    archAlpha: number,
    px: number,
    py: number,
  ): void {
    const { ctx, sprites, layout: L } = this
    const s = L.scale
    const mobile = L.mobile
    const motion = this.transformAt(side, t)
    const offsetX = mobile
      ? side === 'left'
        ? -150
        : 152
      : side === 'left'
        ? -356
        : 404
    const offsetY = mobile
      ? side === 'left'
        ? 4
        : 6
      : side === 'left'
        ? 6
        : 10
    const baseX = L.towerX + offsetX * s
    const baseY = L.groundY + offsetY * s
    const sideScale = mobile
      ? side === 'left'
        ? 0.37
        : 0.32
      : side === 'left'
        ? 0.6
        : 0.52
    const alpha = mobile
      ? side === 'left'
        ? 0.82
        : 0.72
      : side === 'left'
        ? 0.84
        : 0.74

    const drive = this.drive
    const sideSign = side === 'left' ? -1 : 1
    const scrollLift = drive.fall * (mobile ? 8 : 12) + drive.energy * (side === 'left' ? 2 : 4)
    const scrollTilt =
      drive.fall * 1.5 * sideSign + drive.rotZ * 0.16 * sideSign + drive.velocity * 0.22

    ctx.save()
    ctx.translate(
      baseX + (motion.x * (mobile ? 0.55 : 1) + px * (side === 'left' ? 4 : 6)) * s,
      baseY + (motion.y * (mobile ? 0.55 : 1) + py * 3 - scrollLift) * s,
    )
    ctx.rotate((motion.rot + scrollTilt) * DEG)
    ctx.scale(s * sideScale, s * sideScale)
    ctx.globalAlpha = archAlpha * alpha

    this.drawSpire(t, archAlpha, 1.5)

    for (let index = 4; index >= 0; index -= 1) {
      const floor = sprites.tiers[index]
      ctx.save()
      ctx.translate(0, TOWER_ANCHOR_Y[index])
      ctx.drawImage(floor.canvas, -floor.anchorX, -floor.anchorY, floor.w, floor.h)
      ctx.restore()
    }

    ctx.restore()
  }

  private drawSpire(t: number, archAlpha: number, glowScale = 1): void {
    const { ctx } = this
    const pulse = 0.85 + 0.15 * Math.sin((t / LOOP_SECONDS) * TAU * 6)

    ctx.save()
    ctx.globalAlpha = clamp01(archAlpha)
    ctx.strokeStyle = 'rgba(236,184,116,0.85)'
    ctx.lineCap = 'round'
    ctx.lineWidth = 2.6
    ctx.beginPath()
    ctx.moveTo(0, TOWER_SPIRE_BASE)
    ctx.lineTo(0, TOWER_SPIRE_TOP + 6)
    ctx.stroke()
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(-12, TOWER_SPIRE_BASE - 18)
    ctx.lineTo(12, TOWER_SPIRE_BASE - 18)
    ctx.moveTo(-8, TOWER_SPIRE_BASE - 30)
    ctx.lineTo(8, TOWER_SPIRE_BASE - 30)
    ctx.stroke()
    ctx.fillStyle = 'rgba(255,216,154,0.92)'
    ctx.beginPath()
    ctx.arc(0, TOWER_SPIRE_TOP + 5, 3.2, 0, TAU)
    ctx.fill()
    ctx.restore()

    this.glow(
      'gold',
      0,
      TOWER_SPIRE_TOP,
      36 * glowScale,
      36 * glowScale * (1 + 0.18 * this.drive.energy),
      0.55 * archAlpha * pulse * this.warmBoost(),
    )
  }

  private drawBridges(
    t: number,
    archAlpha: number,
    inversion: number,
    shift: number,
    px: number,
    py: number,
    leftMotion: { x: number; y: number; rot: number },
    rightMotion: { x: number; y: number; rot: number },
    s: number,
  ): void {
    const { ctx, sprites, layout: L } = this
    if (L.mobile) return
    const drive = this.drive

    const drawOne = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      phase: number,
      alpha: number,
      swayAmp: number,
    ): void => {
      const sway =
        Math.sin((t / LOOP_SECONDS) * TAU + phase) * 0.018 * swayAmp +
        inversion * 0.022 * swayAmp +
        drive.velocity * 0.0035 * swayAmp +
        drive.fall * 0.012 * swayAmp
      const progress = clamp(
        0.91 + 0.08 * (0.5 + 0.5 * Math.sin((t / LOOP_SECONDS) * TAU * 2 + phase)) + shift * 0.015,
        0.88,
        1.02,
      )
      const worldAx = L.towerX + ax * s
      const worldAy = L.groundY + ay * s
      const worldBx = L.towerX + bx * s
      const worldBy = L.groundY + by * s
      const dx = worldBx - worldAx
      const dy = worldBy - worldAy
      const length = Math.hypot(dx, dy) * progress
      const angle = Math.atan2(dy, dx) + sway
      const bridgeH = length * (sprites.bridge.h / sprites.bridge.w) * 1.18

      ctx.save()
      ctx.translate(worldAx, worldAy)
      ctx.rotate(angle)
      ctx.globalAlpha = clamp01(archAlpha * alpha)
      ctx.drawImage(sprites.bridge.canvas, 0, -(44 / 72) * bridgeH, length, bridgeH)
      ctx.restore()

      for (const fraction of [0.3, 0.68]) {
        const gx = worldAx + Math.cos(angle) * length * fraction
        const gy = worldAy + Math.sin(angle) * length * fraction
        const flicker = 0.8 + 0.2 * Math.sin((t / LOOP_SECONDS) * TAU * 9 + phase + fraction * 9)
        this.glow(
          'warm',
          gx,
          gy - 2 * s,
          22 * s * (1 + 0.15 * drive.energy),
          22 * s * (1 + 0.15 * drive.energy),
          0.4 * archAlpha * alpha * flicker * this.warmBoost(),
        )
      }
    }

    const liftMain = drive.fall * 32
    const liftSide = drive.fall * 22

    // Jembatan kiri: dari menara utama ke menara kiri.
    drawOne(
      -90 + px * 3,
      -302 - liftMain + py * 2,
      -311.6 + leftMotion.x + px * 2,
      -227 + leftMotion.y + py * 2 - liftSide,
      1.2,
      0.94,
      1.1,
    )

    // Jembatan kanan: dari menara utama ke menara kanan.
    drawOne(
      92 + px * 3,
      -236 - liftMain + py * 2,
      367.6 + rightMotion.x + px * 2,
      -191.8 + rightMotion.y + py * 2 - liftSide,
      3.4,
      0.88,
      0.9,
    )
  }

  /* ------------------------------------------------------------------ */
  /* Menara utama                                                        */
  /* ------------------------------------------------------------------ */

  private drawTower(
    t: number,
    archAlpha: number,
    inversion: number,
    flash: number,
    px: number,
    py: number,
    loopPhase: number,
  ): void {
    const { ctx, sprites, layout: L, params } = this
    const s = L.scale
    const drive = this.drive
    const warm = this.warmBoost()
    const bob = Math.sin(loopPhase * 2) * 2.2
    const scrollLift = drive.fall * 36 * s

    this.glow(
      'warm',
      L.towerX + px * 5 * s + drive.rotZ * 1.5 * s,
      L.groundY - 320 * s - scrollLift * 0.7,
      360 * s * (1 + 0.12 * drive.energy),
      380 * s * (1 + 0.12 * drive.energy),
      (0.13 + inversion * 0.05 + flash * 0.08) * archAlpha * warm,
    )

    ctx.save()
    ctx.translate(
      L.towerX + (px * 8 + bob * 0.25 + drive.rotZ * 0.9) * s,
      L.groundY + (bob + py * 4) * s - scrollLift,
    )
    ctx.rotate(
      Math.sin((t / LOOP_SECONDS) * TAU) * 0.006 -
        inversion * 0.011 +
        px * 0.007 +
        drive.rotZ * 0.0035 +
        drive.velocity * 0.0016,
    )
    ctx.scale(s, s)

    this.drawSpire(t, archAlpha, 1)

    for (let index = 4; index >= 0; index -= 1) {
      const tracks = TIER_TRACKS[index]
      // Semakin ke atas, semakin lebar dan miring saat scroll (seperti lantai yang terpisah).
      const ox = track(t, tracks.x) + (index - 2) * drive.fall * 9
      const oy = track(t, tracks.y) - drive.fall * index * 2.6
      const rot = track(t, tracks.rot) + (index - 2) * drive.fall * 1.15
      const floor = sprites.tiers[index]

      ctx.save()
      ctx.translate(ox, TOWER_ANCHOR_Y[index] + oy)
      ctx.rotate(rot * DEG)
      ctx.globalAlpha = clamp01(archAlpha)
      ctx.drawImage(floor.canvas, -floor.anchorX, -floor.anchorY, floor.w, floor.h)

      // Glow hangat lembut di tengah tiap lantai
      this.glow(
        'warm',
        ox,
        TOWER_ANCHOR_Y[index] + oy - 26,
        floor.w * 0.3 * (1 + 0.14 * drive.energy),
        58 * (1 + 0.14 * drive.energy),
        (0.07 + inversion * 0.035) * archAlpha * warm,
      )

      if (params.lanternTiers.includes(index)) {
        for (let side = 0; side < floor.tips.length; side += 1) {
          const tip = floor.tips[side]
          const phase = index * 1.37 + side * 2.1
          const sway =
            Math.sin(t * 1.25 + phase) * (0.11 + drive.fall * 0.045) +
            inversion * Math.sin(t * 2.2 + phase) * 0.09 +
            this.pointerX * 0.05 +
            drive.velocity * 0.012

          ctx.save()
          ctx.translate(tip.dx, tip.dy)
          ctx.rotate(sway)
          ctx.globalAlpha = clamp01(archAlpha)
          ctx.drawImage(sprites.lantern.canvas, -14, -2, 28, 56)
          const flicker = 0.82 + 0.18 * Math.sin(t * 5.1 + phase * 3.7)
          const glowSize = 1 + 0.16 * drive.energy + 0.05 * drive.pulse * drive.energy
          this.glow('warm', 0, 27, 34 * glowSize, 40 * glowSize, 0.56 * archAlpha * flicker * warm)
          ctx.restore()
        }
      }

      ctx.restore()
    }

    ctx.restore()
  }

  /* ------------------------------------------------------------------ */
  /* Ruang shoji mengambang                                              */
  /* ------------------------------------------------------------------ */

  private drawRoom(
    id: RoomId,
    t: number,
    archAlpha: number,
    inversion: number,
    px: number,
    py: number,
  ): void {
    const { ctx, sprites, layout: L, params } = this
    if (!params.rooms.includes(id)) return
    if (id === 'attic' && !L.showAttic) return

    const variant = ROOM_VARIANTS[id]
    const roomSprite = sprites.rooms[variant]
    const base = roomSprite.base
    const home = L.rooms[id]
    const tracks = ROOM_TRACKS[id]
    const s = L.scale

    const drive = this.drive
    const warm = this.warmBoost()
    const mx = track(t, tracks.x)
    const my = track(t, tracks.y)
    const baseRot = track(t, tracks.rot)
    const scale = track(t, tracks.scale)
    const open = clamp01(track(t, tracks.open))
    const alpha = clamp01(track(t, tracks.alpha))

    const depth = id === 'library' ? 6 : 14
    let cx = home.x + mx * s + px * depth * s * 0.6
    let cy = home.y + my * s + py * depth * s * 0.4

    // Scroll-driven: ruang menyebar radial dari pusat menara lalu jatuh ke atas.
    const focusX = L.towerX
    const focusY = L.groundY - 315 * s
    const spread = 1 + 0.2 * drive.fall
    cx = focusX + (cx - focusX) * spread + drive.rotZ * (id === 'library' ? 2.4 : 4.2) * s
    cy =
      focusY +
      (cy - focusY) * (1 + 0.14 * drive.fall) -
      drive.fall * (26 + depth * 1.8) * s -
      drive.velocity * 5 * s

    const roomSign = id === 'library' ? -1 : 1
    const scrollTilt =
      roomSign * drive.fall * 5.2 +
      drive.rotZ * roomSign * 0.55 +
      drive.velocity * 0.55
    const rot = baseRot + scrollTilt
    const k = s * scale * ROOM_BASE_SCALE[id] * (1 + 0.1 * drive.fall)
    const w = base.w * k
    const h = base.h * k

    this.glow(
      'warm',
      cx,
      cy - h * 0.04,
      w * 0.9 * (1 + 0.12 * drive.energy),
      h * 1.08 * (1 + 0.12 * drive.energy),
      (0.14 + 0.2 * open + inversion * 0.05) * alpha * archAlpha * warm,
    )

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(rot * DEG)
    ctx.globalAlpha = clamp01(archAlpha * alpha)
    ctx.drawImage(base.canvas, -w / 2, -h / 2, w, h)

    const ox = (base.opening.x - base.w / 2) * k
    const oy = (base.opening.y - base.h / 2) * k
    const ow = base.opening.w * k
    const oh = base.opening.h * k
    const slide = open * (ow / 2) * 0.96

    ctx.save()
    ctx.beginPath()
    ctx.rect(ox, oy, ow, oh)
    ctx.clip()
    ctx.drawImage(roomSprite.door.canvas, ox - slide, oy, ow / 2, oh)
    ctx.drawImage(roomSprite.door.canvas, ox + ow / 2 + slide, oy, ow / 2, oh)
    ctx.restore()
    ctx.restore()

    this.glow(
      'gold',
      cx,
      cy - h * 0.02,
      ow * 0.72 * (1 + 0.18 * drive.energy + 0.05 * drive.pulse * drive.energy),
      oh * 0.86 * (1 + 0.18 * drive.energy + 0.05 * drive.pulse * drive.energy),
      (0.05 + 0.15 * open) * alpha * archAlpha * warm,
    )
  }

  /* ------------------------------------------------------------------ */
  /* Lentera langit & bara                                               */
  /* ------------------------------------------------------------------ */

  private drawSkyLanterns(
    t: number,
    archAlpha: number,
    inversion: number,
    px: number,
    s: number,
  ): void {
    const { ctx, sprites, params, layout: L } = this
    const count = params.skyLanterns
    if (count <= 0) return
    const drive = this.drive
    const warm = this.warmBoost()

    for (let i = 0; i < count; i += 1) {
      const travel = wrap01(i / count + t / LOOP_SECONDS + 0.08)
      const fade = smoothstep(0, 0.12, travel) * (1 - smoothstep(0.82, 1, travel))
      const alpha = fade * 0.92 * archAlpha
      if (alpha < 0.02) continue

      const x =
        L.towerX +
        ((i + 0.5) / count - 0.5) * 580 * s +
        Math.sin((t / LOOP_SECONDS) * TAU * (1 + (i % 3)) + i * 2.1) * 22 * s +
        px * 18 * s +
        drive.rotZ * 6 * s
      const y =
        L.groundY +
        46 * s -
        travel * 720 * s -
        inversion * 20 * s -
        drive.fall * 22 * s -
        drive.velocity * 8 * s
      const lh = (40 + (i % 3) * 7) * s
      const lw = lh * 0.5
      const tilt = Math.sin(t * 0.7 + i * 1.9) * 0.09 + drive.rotZ * 0.004 + drive.velocity * 0.01

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(tilt)
      ctx.globalAlpha = clamp01(alpha)
      ctx.drawImage(sprites.lantern.canvas, -lw / 2, 0, lw, lh)
      ctx.restore()

      const glowSize = 1 + 0.16 * drive.energy + 0.05 * drive.pulse * drive.energy
      this.glow('warm', x, y + lh * 0.46, lh * 0.82 * glowSize, lh * 0.9 * glowSize, 0.45 * alpha * warm)
    }
  }

  private drawEmbers(
    t: number,
    s: number,
    archAlpha: number,
    inversion: number,
    px: number,
  ): void {
    const { ctx, sprites, layout: L } = this
    const drive = this.drive
    const areaW = 760 * s
    const areaH = 560 * s
    const baseX = L.towerX - 150 * s + drive.rotZ * 4 * s
    const baseY = L.groundY - 8 * s

    for (const ember of this.embers) {
      const travel = wrap01(
        ember.y +
          (t / LOOP_SECONDS) * ember.speed +
          inversion * 0.035 +
          drive.velocity * 0.01 +
          drive.fall * 0.012,
      )
      const fade = Math.sin(travel * Math.PI)
      const twinkle = 0.55 + 0.45 * Math.sin(t * ember.twinkle + ember.phase * 4)
      const alpha = clamp01(fade * twinkle * (0.55 + 0.35 * ember.size)) * archAlpha
      if (alpha < 0.02) continue

      const x =
        baseX +
        (ember.x - 0.5) * areaW +
        Math.sin(t * ember.swaySpeed + ember.phase) * ember.swayAmp * s +
        px * 16 * s
      const y = baseY - travel * areaH + Math.sin(t * 0.6 + ember.phase) * 10 * s
      const radius = (5 + ember.size * 6) * s * (1 + 0.18 * drive.energy)

      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = alpha
      ctx.drawImage(
        (ember.crimson ? sprites.glows.crimson : sprites.glows.gold).canvas,
        x - radius,
        y - radius,
        radius * 2,
        radius * 2,
      )
      ctx.restore()
    }
  }
}
