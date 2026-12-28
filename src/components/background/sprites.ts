/**
 * Pelukis sprite offscreen untuk latar Infinity Castle.
 * Semua modul (tingkat pagoda, ruang shoji, jembatan, lentera, kabut, cahaya)
 * digambar orisinal dengan Canvas 2D lalu dipakai ulang setiap frame.
 */

import { seededRandom, type GlowKind, type RoomVariant } from './scene'

const TAU = Math.PI * 2
const TOP_PAD = 18
const EAVE_LIP = 6
const BOTTOM_PAD = 8
const TIP_EXT = 20
const SIDE_PAD = 18

export interface Sprite {
  canvas: HTMLCanvasElement
  w: number
  h: number
}

export interface FloorSprite extends Sprite {
  anchorX: number
  anchorY: number
  /** Ujung atap kiri & kanan relatif terhadap anchor bawah-tengah (satuan tower). */
  tips: { dx: number; dy: number }[]
}

export interface RoomBaseSprite extends Sprite {
  opening: { x: number; y: number; w: number; h: number }
}

export interface RoomVariantSprite {
  base: RoomBaseSprite
  door: Sprite
}

export interface SpriteSet {
  density: number
  tiers: FloorSprite[]
  rooms: Record<RoomVariant, RoomVariantSprite>
  bridge: Sprite
  lantern: Sprite
  moon: Sprite
  beam: Sprite
  fogCool: Sprite
  fogWarm: Sprite
  fogCrimson: Sprite
  glows: Record<GlowKind, Sprite>
}

/** Posisi vertikal anchor tiap tingkat (satuan tower, negatif = ke atas). */
export const TOWER_ANCHOR_Y = [0, -162, -294, -406, -500]
export const TOWER_SPIRE_BASE = -586
export const TOWER_SPIRE_TOP = -656

export interface TierSpec {
  eaveHalf: number
  roofRise: number
  wallHalf: number
  wallH: number
  cols: number
  rows: number
  litChance: number
  seed: number
}

export const TIER_SPECS: TierSpec[] = [
  { eaveHalf: 196, roofRise: 80, wallHalf: 126, wallH: 136, cols: 6, rows: 2, litChance: 0.66, seed: 11 },
  { eaveHalf: 162, roofRise: 68, wallHalf: 104, wallH: 106, cols: 5, rows: 2, litChance: 0.58, seed: 23 },
  { eaveHalf: 128, roofRise: 56, wallHalf: 82, wallH: 86, cols: 4, rows: 1, litChance: 0.56, seed: 37 },
  { eaveHalf: 98, roofRise: 46, wallHalf: 60, wallH: 68, cols: 3, rows: 1, litChance: 0.52, seed: 41 },
  { eaveHalf: 72, roofRise: 36, wallHalf: 40, wallH: 52, cols: 2, rows: 1, litChance: 0.5, seed: 53 },
]

interface RoomSpec {
  w: number
  h: number
  opening: { x: number; y: number; w: number; h: number }
  roofH: number
  doorCols: number
  doorRows: number
  seed: number
}

const ROOM_SPECS: Record<RoomVariant, RoomSpec> = {
  large: {
    w: 360,
    h: 236,
    opening: { x: 26, y: 42, w: 308, h: 162 },
    roofH: 26,
    doorCols: 3,
    doorRows: 4,
    seed: 3,
  },
  medium: {
    w: 250,
    h: 170,
    opening: { x: 20, y: 32, w: 210, h: 110 },
    roofH: 20,
    doorCols: 3,
    doorRows: 3,
    seed: 7,
  },
  small: {
    w: 172,
    h: 120,
    opening: { x: 14, y: 25, w: 144, h: 72 },
    roofH: 15,
    doorCols: 2,
    doorRows: 3,
    seed: 13,
  },
}

/* ------------------------------------------------------------------ */
/* Helper dasar                                                        */
/* ------------------------------------------------------------------ */

function createLayer(
  w: number,
  h: number,
  density: number,
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): Sprite {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(w * density))
  canvas.height = Math.max(1, Math.ceil(h * density))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D tidak tersedia di browser ini.')
  ctx.scale(density, density)
  paint(ctx, w, h)
  return { canvas, w, h }
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
): void {
  const r = Math.min(radius, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/* ------------------------------------------------------------------ */
/* Glow, bulan, berkas cahaya, kabut                                   */
/* ------------------------------------------------------------------ */

const GLOW_STOPS: Record<GlowKind, [number, string][]> = {
  warm: [
    [0, 'rgba(255,226,178,0.92)'],
    [0.22, 'rgba(255,177,96,0.58)'],
    [0.5, 'rgba(232,128,64,0.2)'],
    [0.78, 'rgba(190,74,46,0.05)'],
    [1, 'rgba(190,74,46,0)'],
  ],
  gold: [
    [0, 'rgba(255,243,214,0.98)'],
    [0.2, 'rgba(255,205,128,0.65)'],
    [0.48, 'rgba(235,164,78,0.24)'],
    [1, 'rgba(235,164,78,0)'],
  ],
  crimson: [
    [0, 'rgba(255,148,112,0.8)'],
    [0.24, 'rgba(208,74,68,0.48)'],
    [0.55, 'rgba(150,40,50,0.16)'],
    [1, 'rgba(120,28,40,0)'],
  ],
  cool: [
    [0, 'rgba(165,154,255,0.55)'],
    [0.3, 'rgba(106,92,215,0.3)'],
    [0.62, 'rgba(62,52,150,0.09)'],
    [1, 'rgba(40,32,110,0)'],
  ],
}

function createGlowSprite(kind: GlowKind, density: number): Sprite {
  return createLayer(256, 256, density, (ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
    for (const [offset, color] of GLOW_STOPS[kind]) gradient.addColorStop(offset, color)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, w, h)
  })
}

function createMoonSprite(density: number): Sprite {
  return createLayer(360, 360, density, (ctx) => {
    const cx = 180
    const cy = 180
    const radius = 90

    const halo = ctx.createRadialGradient(cx, cy, 24, cx, cy, 176)
    halo.addColorStop(0, 'rgba(255,196,140,0.42)')
    halo.addColorStop(0.4, 'rgba(226,120,88,0.22)')
    halo.addColorStop(0.7, 'rgba(150,60,78,0.08)')
    halo.addColorStop(1, 'rgba(90,40,70,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, 360, 360)

    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, TAU)
    ctx.clip()

    const disc = ctx.createRadialGradient(152, 144, 6, cx, cy, radius * 1.04)
    disc.addColorStop(0, 'rgba(255,246,226,0.96)')
    disc.addColorStop(0.36, 'rgba(255,216,164,0.92)')
    disc.addColorStop(0.7, 'rgba(238,154,110,0.84)')
    disc.addColorStop(1, 'rgba(184,90,100,0.72)')
    ctx.fillStyle = disc
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)

    const texture = seededRandom(77)
    for (let i = 0; i < 7; i += 1) {
      const ex = cx + (texture() - 0.5) * 130
      const ey = cy + (texture() - 0.5) * 140
      const erx = 18 + texture() * 26
      const ery = 5 + texture() * 8
      ctx.save()
      ctx.translate(ex, ey)
      ctx.rotate((texture() - 0.5) * 0.5)
      const spot = ctx.createRadialGradient(0, 0, 0, 0, 0, erx)
      spot.addColorStop(0, 'rgba(120,54,68,0.16)')
      spot.addColorStop(1, 'rgba(120,54,68,0)')
      ctx.scale(1, ery / erx)
      ctx.fillStyle = spot
      ctx.beginPath()
      ctx.arc(0, 0, erx, 0, TAU)
      ctx.fill()
      ctx.restore()
    }
    ctx.restore()

    // Rim hangat di sisi kiri atas
    ctx.save()
    ctx.beginPath()
    ctx.arc(cx, cy, radius - 1.5, -2.35, -0.75)
    ctx.strokeStyle = 'rgba(255,242,214,0.55)'
    ctx.lineWidth = 2
    ctx.lineCap = 'round'
    ctx.stroke()
    ctx.restore()

    ctx.beginPath()
    ctx.arc(cx, cy, radius + 14, 0, TAU)
    ctx.strokeStyle = 'rgba(235,164,78,0.18)'
    ctx.lineWidth = 1
    ctx.stroke()
  })
}

function createBeamSprite(density: number): Sprite {
  return createLayer(260, 680, density, (ctx, w, h) => {
    const gradient = ctx.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, 'rgba(255,222,170,0.62)')
    gradient.addColorStop(0.32, 'rgba(244,178,104,0.28)')
    gradient.addColorStop(0.72, 'rgba(220,132,74,0.09)')
    gradient.addColorStop(1, 'rgba(200,110,60,0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.moveTo(w * 0.42, 0)
    ctx.lineTo(w * 0.58, 0)
    ctx.lineTo(w, h)
    ctx.lineTo(0, h)
    ctx.closePath()
    ctx.fill()

    ctx.globalCompositeOperation = 'destination-in'
    const mask = ctx.createLinearGradient(0, 0, w, 0)
    mask.addColorStop(0, 'rgba(0,0,0,0)')
    mask.addColorStop(0.26, 'rgba(0,0,0,0.72)')
    mask.addColorStop(0.5, 'rgba(0,0,0,1)')
    mask.addColorStop(0.74, 'rgba(0,0,0,0.72)')
    mask.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = mask
    ctx.fillRect(0, 0, w, h)
  })
}

function createFogSprite(
  color: readonly [number, number, number],
  seed: number,
  density: number,
): Sprite {
  const w = 340
  const h = 180
  return createLayer(w, h, density, (ctx) => {
    const rng = seededRandom(seed)
    for (let i = 0; i < 9; i += 1) {
      const cx = w * (0.18 + rng() * 0.64)
      const cy = h * (0.36 + rng() * 0.3)
      const rx = w * (0.16 + rng() * 0.16)
      const ry = h * (0.18 + rng() * 0.16)
      const alpha = 0.15 + rng() * 0.12
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(1, ry / rx)
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
      gradient.addColorStop(0, `rgba(${color[0]},${color[1]},${color[2]},${alpha})`)
      gradient.addColorStop(0.55, `rgba(${color[0]},${color[1]},${color[2]},${alpha * 0.5})`)
      gradient.addColorStop(1, `rgba(${color[0]},${color[1]},${color[2]},0)`)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(0, 0, rx, 0, TAU)
      ctx.fill()
      ctx.restore()
    }

    ctx.globalCompositeOperation = 'destination-in'
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.scale(1, h / w)
    const mask = ctx.createRadialGradient(0, 0, w * 0.08, 0, 0, w * 0.5)
    mask.addColorStop(0, 'rgba(0,0,0,1)')
    mask.addColorStop(0.62, 'rgba(0,0,0,0.82)')
    mask.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = mask
    ctx.beginPath()
    ctx.arc(0, 0, w * 0.5, 0, TAU)
    ctx.fill()
    ctx.restore()
    ctx.globalCompositeOperation = 'source-over'
  })
}

/* ------------------------------------------------------------------ */
/* Tingkat pagoda                                                      */
/* ------------------------------------------------------------------ */

function roofShape(
  ctx: CanvasRenderingContext2D,
  cx: number,
  eaveY: number,
  halfW: number,
  roofH: number,
): void {
  const topHalf = Math.max(halfW * 0.34, 9)
  const tipX = halfW + TIP_EXT
  const tipY = eaveY - 10
  ctx.beginPath()
  ctx.moveTo(cx - topHalf, eaveY - roofH)
  ctx.lineTo(cx + topHalf, eaveY - roofH)
  ctx.bezierCurveTo(
    cx + topHalf + 14,
    eaveY - roofH * 0.52,
    cx + halfW * 0.7,
    eaveY - 4,
    cx + tipX,
    tipY,
  )
  ctx.quadraticCurveTo(cx + halfW + 10, eaveY + 6, cx + halfW * 0.7, eaveY + 10)
  ctx.quadraticCurveTo(cx + halfW * 0.4, eaveY + 11, cx + halfW * 0.3, eaveY + 13)
  ctx.lineTo(cx - halfW * 0.3, eaveY + 13)
  ctx.quadraticCurveTo(cx - halfW * 0.4, eaveY + 11, cx - halfW * 0.7, eaveY + 10)
  ctx.quadraticCurveTo(cx - halfW - 10, eaveY + 6, cx - tipX, tipY)
  ctx.bezierCurveTo(
    cx - halfW * 0.7,
    eaveY - 4,
    cx - topHalf - 14,
    eaveY - roofH * 0.52,
    cx - topHalf,
    eaveY - roofH,
  )
  ctx.closePath()
}

function roofRimPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  eaveY: number,
  halfW: number,
  roofH: number,
): void {
  const topHalf = Math.max(halfW * 0.34, 9)
  const tipX = halfW + TIP_EXT
  const tipY = eaveY - 10
  ctx.beginPath()
  ctx.moveTo(cx - tipX, tipY)
  ctx.bezierCurveTo(
    cx - halfW * 0.7,
    eaveY - 4,
    cx - topHalf - 14,
    eaveY - roofH * 0.52,
    cx - topHalf,
    eaveY - roofH,
  )
  ctx.lineTo(cx + topHalf, eaveY - roofH)
  ctx.bezierCurveTo(
    cx + topHalf + 14,
    eaveY - roofH * 0.52,
    cx + halfW * 0.7,
    eaveY - 4,
    cx + tipX,
    tipY,
  )
}

function drawShojiWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lit: boolean,
): void {
  if (lit) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const glowRadius = Math.max(w, h) * 1.35
    const glow = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      0,
      x + w / 2,
      y + h / 2,
      glowRadius,
    )
    glow.addColorStop(0, 'rgba(255,176,96,0.28)')
    glow.addColorStop(0.5, 'rgba(235,132,72,0.08)')
    glow.addColorStop(1, 'rgba(235,132,72,0)')
    ctx.fillStyle = glow
    ctx.fillRect(x + w / 2 - glowRadius, y + h / 2 - glowRadius, glowRadius * 2, glowRadius * 2)
    ctx.restore()
  }

  roundedRect(ctx, x, y, w, h, 1.6)
  if (lit) {
    const fill = ctx.createLinearGradient(0, y, 0, y + h)
    fill.addColorStop(0, '#fff2d6')
    fill.addColorStop(0.42, '#f8c47a')
    fill.addColorStop(0.78, '#e18f49')
    fill.addColorStop(1, '#b35a2d')
    ctx.fillStyle = fill
  } else {
    const fill = ctx.createLinearGradient(0, y, 0, y + h)
    fill.addColorStop(0, '#2a1e34')
    fill.addColorStop(1, '#150e1e')
    ctx.fillStyle = fill
  }
  ctx.fill()

  // Pantulan cahaya di kaca shoji
  ctx.save()
  roundedRect(ctx, x, y, w, h, 1.6)
  ctx.clip()
  if (lit) {
    const sheen = ctx.createLinearGradient(x, y, x + w, y + h)
    sheen.addColorStop(0, 'rgba(255,252,238,0.55)')
    sheen.addColorStop(0.45, 'rgba(255,244,220,0.08)')
    sheen.addColorStop(1, 'rgba(120,50,24,0.22)')
    ctx.fillStyle = sheen
    ctx.fillRect(x, y, w, h)
  } else {
    ctx.fillStyle = 'rgba(150,130,210,0.08)'
    ctx.fillRect(x, y, w, h * 0.5)
  }

  // Kisi shoji
  const barColor = lit ? 'rgba(48,23,17,0.6)' : 'rgba(235,164,78,0.17)'
  ctx.strokeStyle = barColor
  ctx.lineWidth = Math.min(1.7, Math.max(1, w * 0.055))
  const verticals = w > 30 ? 2 : 1
  for (let i = 1; i <= verticals; i += 1) {
    const gx = x + (w * i) / (verticals + 1)
    ctx.beginPath()
    ctx.moveTo(gx, y)
    ctx.lineTo(gx, y + h)
    ctx.stroke()
  }
  const horizontals = h > 30 ? 2 : 1
  for (let i = 1; i <= horizontals; i += 1) {
    const gy = y + (h * i) / (horizontals + 1)
    ctx.beginPath()
    ctx.moveTo(x, gy)
    ctx.lineTo(x + w, gy)
    ctx.stroke()
  }
  ctx.restore()

  roundedRect(ctx, x, y, w, h, 1.6)
  ctx.strokeStyle = lit ? 'rgba(32,15,13,0.9)' : 'rgba(10,6,12,0.85)'
  ctx.lineWidth = 2
  ctx.stroke()
  roundedRect(ctx, x + 1.2, y + 1.2, w - 2.4, h - 2.4, 1.2)
  ctx.strokeStyle = lit ? 'rgba(255,226,178,0.34)' : 'rgba(235,164,78,0.1)'
  ctx.lineWidth = 0.8
  ctx.stroke()
}

function paintFloor(ctx: CanvasRenderingContext2D, ctxW: number, ctxH: number, spec: TierSpec): void {
  const cx = ctxW / 2
  const eaveY = TOP_PAD + spec.roofRise
  const wallTop = eaveY + EAVE_LIP
  const wallBottom = wallTop + spec.wallH
  const wallX = cx - spec.wallHalf

  ctx.clearRect(0, 0, ctxW, ctxH)

  /* ---------- Dinding kayu ---------- */
  const wallGradient = ctx.createLinearGradient(0, wallTop, 0, wallBottom)
  wallGradient.addColorStop(0, '#402327')
  wallGradient.addColorStop(0.5, '#26161d')
  wallGradient.addColorStop(1, '#150d14')
  ctx.fillStyle = wallGradient
  ctx.fillRect(wallX, wallTop, spec.wallHalf * 2, spec.wallH)

  // Serat papan vertikal
  ctx.save()
  ctx.beginPath()
  ctx.rect(wallX, wallTop, spec.wallHalf * 2, spec.wallH)
  ctx.clip()
  ctx.strokeStyle = 'rgba(245,220,190,0.04)'
  ctx.lineWidth = 1
  for (let x = wallX + 6; x < wallX + spec.wallHalf * 2; x += 13) {
    ctx.beginPath()
    ctx.moveTo(x, wallTop)
    ctx.lineTo(x, wallBottom)
    ctx.stroke()
  }
  const depthShade = ctx.createLinearGradient(wallX, 0, wallX + spec.wallHalf * 2, 0)
  depthShade.addColorStop(0, 'rgba(0,0,0,0.42)')
  depthShade.addColorStop(0.12, 'rgba(0,0,0,0)')
  depthShade.addColorStop(0.88, 'rgba(0,0,0,0)')
  depthShade.addColorStop(1, 'rgba(0,0,0,0.46)')
  ctx.fillStyle = depthShade
  ctx.fillRect(wallX, wallTop, spec.wallHalf * 2, spec.wallH)
  ctx.restore()

  /* ---------- Jendela shoji ---------- */
  const padX = Math.max(7, spec.wallHalf * 0.1)
  const padTop = 12
  const padBottom = 11
  const gapX = spec.cols >= 5 ? 6 : 5
  const gapY = 6
  const innerW = spec.wallHalf * 2 - padX * 2
  const innerH = spec.wallH - padTop - padBottom
  const windowW = (innerW - gapX * (spec.cols - 1)) / spec.cols
  const windowH = (innerH - gapY * (spec.rows - 1)) / spec.rows

  const litMap: boolean[][] = []
  let litCount = 0
  const rng = seededRandom(spec.seed)
  for (let r = 0; r < spec.rows; r += 1) {
    const row: boolean[] = []
    for (let c = 0; c < spec.cols; c += 1) {
      const lit = rng() < spec.litChance
      if (lit) litCount += 1
      row.push(lit)
    }
    litMap.push(row)
  }
  if (litCount === 0) litMap[0][Math.floor(spec.cols / 2)] = true

  for (let r = 0; r < spec.rows; r += 1) {
    for (let c = 0; c < spec.cols; c += 1) {
      const x = cx - spec.wallHalf + padX + c * (windowW + gapX)
      const y = wallTop + padTop + r * (windowH + gapY)
      drawShojiWindow(ctx, x, y, windowW, windowH, litMap[r][c])
    }
  }

  // Tiang vertikal di tepi dinding
  for (const side of [-1, 1]) {
    const postX = side < 0 ? wallX : wallX + spec.wallHalf * 2 - 7
    const postGradient = ctx.createLinearGradient(postX, 0, postX + 7, 0)
    postGradient.addColorStop(0, '#1a1017')
    postGradient.addColorStop(0.5, '#3b2224')
    postGradient.addColorStop(1, '#170e15')
    ctx.fillStyle = postGradient
    ctx.fillRect(postX, wallTop, 7, spec.wallH)
    ctx.fillStyle = 'rgba(235,164,78,0.28)'
    ctx.fillRect(side < 0 ? postX + 6.2 : postX, wallTop, 0.8, spec.wallH)
  }

  // Balok horizontal bawah
  const beamTop = wallBottom - 8
  const beamGradient = ctx.createLinearGradient(0, beamTop, 0, wallBottom + BOTTOM_PAD)
  beamGradient.addColorStop(0, '#4a2a28')
  beamGradient.addColorStop(0.45, '#25151b')
  beamGradient.addColorStop(1, '#110b12')
  ctx.fillStyle = beamGradient
  ctx.fillRect(wallX - 7, beamTop, spec.wallHalf * 2 + 14, BOTTOM_PAD + 8)
  ctx.fillStyle = 'rgba(255,204,138,0.28)'
  ctx.fillRect(wallX - 5, beamTop, spec.wallHalf * 2 + 10, 1.2)

  // Railing balkon
  ctx.save()
  ctx.strokeStyle = 'rgba(255,196,124,0.38)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(wallX - 6, wallTop + 2.4)
  ctx.lineTo(wallX + spec.wallHalf * 2 + 6, wallTop + 2.4)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(255,196,124,0.26)'
  ctx.lineWidth = 1.2
  const postCount = spec.cols * 2 + 1
  const postStep = (spec.wallHalf * 2 + 10) / (postCount - 1)
  for (let i = 0; i < postCount; i += 1) {
    const px = wallX - 5 + i * postStep
    ctx.beginPath()
    ctx.moveTo(px, wallTop + 2.4)
    ctx.lineTo(px, wallTop + 9)
    ctx.stroke()
  }
  ctx.restore()

  /* ---------- Atap lengkung ---------- */
  roofShape(ctx, cx, eaveY, spec.eaveHalf, spec.roofRise)
  const roofGradient = ctx.createLinearGradient(0, TOP_PAD, 0, eaveY + 14)
  roofGradient.addColorStop(0, '#6c3c3e')
  roofGradient.addColorStop(0.32, '#44262f')
  roofGradient.addColorStop(0.72, '#251621')
  roofGradient.addColorStop(1, '#120b14')
  ctx.fillStyle = roofGradient
  ctx.fill()

  // Rusuk atap di dalam clip
  ctx.save()
  roofShape(ctx, cx, eaveY, spec.eaveHalf, spec.roofRise)
  ctx.clip()
  const apexY = eaveY - spec.roofRise
  const topHalf = Math.max(spec.eaveHalf * 0.34, 9)
  ctx.strokeStyle = 'rgba(255,196,130,0.11)'
  ctx.lineWidth = 1.1
  for (const offset of [-0.72, -0.42, 0, 0.42, 0.72]) {
    ctx.beginPath()
    ctx.moveTo(cx + offset * topHalf, apexY + 1)
    ctx.quadraticCurveTo(
      cx + offset * spec.eaveHalf * 0.9,
      eaveY - spec.roofRise * 0.35,
      cx + offset * spec.eaveHalf * 1.52,
      eaveY + 8,
    )
    ctx.stroke()
  }

  // Kilau hangat di sisi atas atap
  const roofSheen = ctx.createLinearGradient(0, TOP_PAD, 0, eaveY)
  roofSheen.addColorStop(0, 'rgba(255,205,140,0.28)')
  roofSheen.addColorStop(0.4, 'rgba(255,170,100,0.07)')
  roofSheen.addColorStop(1, 'rgba(255,170,100,0)')
  ctx.fillStyle = roofSheen
  ctx.fillRect(0, 0, ctxW, eaveY + 15)

  // Bayangan bawah eaves
  ctx.strokeStyle = 'rgba(4,2,8,0.5)'
  ctx.lineWidth = 2.2
  ctx.beginPath()
  ctx.moveTo(cx - spec.eaveHalf * 0.72, eaveY + 7)
  ctx.quadraticCurveTo(cx, eaveY + 12.5, cx + spec.eaveHalf * 0.72, eaveY + 7)
  ctx.stroke()
  ctx.restore()

  // Garis cahaya di tepi atas atap
  roofRimPath(ctx, cx, eaveY, spec.eaveHalf, spec.roofRise)
  const rimGradient = ctx.createLinearGradient(cx - spec.eaveHalf, 0, cx + spec.eaveHalf, 0)
  rimGradient.addColorStop(0, 'rgba(255,210,146,0.5)')
  rimGradient.addColorStop(0.5, 'rgba(255,226,178,0.85)')
  rimGradient.addColorStop(1, 'rgba(255,210,146,0.5)')
  ctx.strokeStyle = rimGradient
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.stroke()

  // Garis bubungan & finial
  ctx.strokeStyle = 'rgba(255,222,170,0.72)'
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - topHalf + 1, apexY + 2.2)
  ctx.lineTo(cx + topHalf - 1, apexY + 2.2)
  ctx.stroke()

  for (const side of [-1, 1]) {
    const fx = cx + side * topHalf
    const finial = ctx.createRadialGradient(fx, apexY + 1.5, 0, fx, apexY + 1.5, 7)
    finial.addColorStop(0, 'rgba(255,224,160,0.85)')
    finial.addColorStop(1, 'rgba(235,164,78,0)')
    ctx.fillStyle = finial
    ctx.beginPath()
    ctx.arc(fx, apexY + 1.5, 7, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#f6c67f'
    ctx.beginPath()
    ctx.arc(fx, apexY + 1.2, 2.1, 0, TAU)
    ctx.fill()
  }

  // Ujung eaves yang sedikit menyala
  for (const side of [-1, 1]) {
    const tx = cx + side * (spec.eaveHalf + TIP_EXT)
    const ty = eaveY - 10
    const tipGlow = ctx.createRadialGradient(tx, ty, 0, tx, ty, 11)
    tipGlow.addColorStop(0, 'rgba(255,190,110,0.65)')
    tipGlow.addColorStop(1, 'rgba(235,164,78,0)')
    ctx.fillStyle = tipGlow
    ctx.beginPath()
    ctx.arc(tx, ty, 11, 0, TAU)
    ctx.fill()
  }
}

function createFloorSprite(spec: TierSpec, density: number): FloorSprite {
  const w = spec.eaveHalf * 2 + TIP_EXT * 2 + SIDE_PAD * 2
  const eaveY = TOP_PAD + spec.roofRise
  const anchorY = eaveY + EAVE_LIP + spec.wallH
  const h = anchorY + BOTTOM_PAD
  const sprite = createLayer(w, h, density, (ctx, ctxW, ctxH) => paintFloor(ctx, ctxW, ctxH, spec))
  return {
    ...sprite,
    anchorX: w / 2,
    anchorY,
    tips: [
      { dx: -(spec.eaveHalf + TIP_EXT - 4), dy: -(spec.wallH + 15) },
      { dx: spec.eaveHalf + TIP_EXT - 4, dy: -(spec.wallH + 15) },
    ],
  }
}

/* ------------------------------------------------------------------ */
/* Ruang shoji mengambang                                              */
/* ------------------------------------------------------------------ */

function paintRoomBase(ctx: CanvasRenderingContext2D, spec: RoomSpec): void {
  const { w, h, opening, roofH } = spec
  const bodyTop = roofH + 4

  // Badan kayu
  const body = ctx.createLinearGradient(0, bodyTop, 0, h)
  body.addColorStop(0, '#34201f')
  body.addColorStop(0.45, '#21141b')
  body.addColorStop(1, '#120c13')
  roundedRect(ctx, 3, bodyTop, w - 6, h - bodyTop - 2, 5)
  ctx.fillStyle = body
  ctx.fill()

  // Serat kayu vertikal halus
  ctx.save()
  roundedRect(ctx, 3, bodyTop, w - 6, h - bodyTop - 2, 5)
  ctx.clip()
  ctx.strokeStyle = 'rgba(255,214,160,0.035)'
  ctx.lineWidth = 1
  for (let x = 8; x < w; x += 11) {
    ctx.beginPath()
    ctx.moveTo(x, bodyTop)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  ctx.restore()

  /* ---- Dinding samping dengan shoji sempit ---- */
  const sideInset = Math.min(7, opening.x * 0.32)
  if (opening.x - sideInset * 2 >= 7) {
    for (const sideX of [sideInset, opening.x + opening.w + sideInset]) {
      const panelW = opening.x - sideInset * 2
      const panelY = opening.y + 4
      const panelH = opening.h - 22
      const paper = ctx.createLinearGradient(0, panelY, 0, panelY + panelH)
      paper.addColorStop(0, 'rgba(242,203,148,0.78)')
      paper.addColorStop(0.55, 'rgba(196,138,88,0.68)')
      paper.addColorStop(1, 'rgba(104,64,52,0.7)')
      roundedRect(ctx, sideX, panelY, panelW, panelH, 1.5)
      ctx.fillStyle = paper
      ctx.fill()
      ctx.strokeStyle = 'rgba(38,20,17,0.7)'
      ctx.lineWidth = 1.2
      for (let row = 1; row < 4; row += 1) {
        const y = panelY + (panelH * row) / 4
        ctx.beginPath()
        ctx.moveTo(sideX, y)
        ctx.lineTo(sideX + panelW, y)
        ctx.stroke()
      }
      ctx.beginPath()
      ctx.moveTo(sideX + panelW / 2, panelY)
      ctx.lineTo(sideX + panelW / 2, panelY + panelH)
      ctx.stroke()
      roundedRect(ctx, sideX, panelY, panelW, panelH, 1.5)
      ctx.strokeStyle = 'rgba(20,11,15,0.9)'
      ctx.lineWidth = 1.8
      ctx.stroke()
    }
  }

  /* ---- Interior hangat di balik pintu ---- */
  const o = opening
  ctx.save()
  ctx.beginPath()
  ctx.rect(o.x, o.y, o.w, o.h)
  ctx.clip()

  const interior = ctx.createLinearGradient(0, o.y, 0, o.y + o.h)
  interior.addColorStop(0, '#ffdda4')
  interior.addColorStop(0.34, '#f3b467')
  interior.addColorStop(0.68, '#cd763d')
  interior.addColorStop(1, '#6c2c22')
  ctx.fillStyle = interior
  ctx.fillRect(o.x, o.y, o.w, o.h)

  const coreGlow = ctx.createRadialGradient(
    o.x + o.w / 2,
    o.y + o.h * 0.36,
    0,
    o.x + o.w / 2,
    o.y + o.h * 0.36,
    o.w * 0.62,
  )
  coreGlow.addColorStop(0, 'rgba(255,250,232,0.86)')
  coreGlow.addColorStop(0.38, 'rgba(255,223,166,0.42)')
  coreGlow.addColorStop(1, 'rgba(255,190,120,0)')
  ctx.fillStyle = coreGlow
  ctx.fillRect(o.x, o.y, o.w, o.h)

  // Kisi dinding belakang samar
  ctx.strokeStyle = 'rgba(86,38,24,0.16)'
  ctx.lineWidth = 1
  for (let i = 1; i < 4; i += 1) {
    const x = o.x + (o.w * i) / 4
    ctx.beginPath()
    ctx.moveTo(x, o.y + 4)
    ctx.lineTo(x, o.y + o.h * 0.8)
    ctx.stroke()
  }
  for (const fraction of [0.34, 0.56]) {
    const y = o.y + o.h * fraction
    ctx.beginPath()
    ctx.moveTo(o.x, y)
    ctx.lineTo(o.x + o.w, y)
    ctx.stroke()
  }

  // Jendela bundar (marumado) di dinding belakang
  const winX = o.x + o.w / 2
  const winY = o.y + o.h * 0.42
  const winR = Math.max(10, o.w * 0.12)
  ctx.save()
  ctx.beginPath()
  ctx.arc(winX, winY, winR, 0, TAU)
  ctx.fillStyle = 'rgba(255,246,220,0.2)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(74,36,24,0.55)'
  ctx.lineWidth = Math.max(2.5, winR * 0.14)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(74,36,24,0.3)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(winX - winR, winY)
  ctx.lineTo(winX + winR, winY)
  ctx.moveTo(winX, winY - winR)
  ctx.lineTo(winX, winY + winR)
  ctx.stroke()
  ctx.restore()

  // Balok & pilar bayangan di dalam ruangan
  ctx.fillStyle = 'rgba(58,26,22,0.44)'
  ctx.fillRect(o.x + o.w * 0.16, o.y, 5, o.h)
  ctx.fillRect(o.x + o.w * 0.84 - 5, o.y, 5, o.h)
  const ceiling = ctx.createLinearGradient(0, o.y, 0, o.y + o.h * 0.18)
  ceiling.addColorStop(0, 'rgba(48,20,18,0.62)')
  ceiling.addColorStop(0.4, 'rgba(58,26,22,0.3)')
  ceiling.addColorStop(1, 'rgba(58,26,22,0)')
  ctx.fillStyle = ceiling
  ctx.fillRect(o.x, o.y, o.w, o.h * 0.18)
  ctx.fillStyle = 'rgba(58,26,22,0.4)'
  ctx.fillRect(o.x, o.y + o.h * 0.26, o.w, 3)

  // Lentera kecil yang menggantung di dalam ruangan
  const lampX = winX
  ctx.strokeStyle = 'rgba(64,30,20,0.65)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(lampX, o.y + 2)
  ctx.lineTo(lampX, o.y + o.h * 0.11)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,238,196,0.88)'
  roundedRect(ctx, lampX - 4.5, o.y + o.h * 0.11, 9, o.h * 0.1, 4.5)
  ctx.fill()
  ctx.strokeStyle = 'rgba(74,36,24,0.6)'
  ctx.lineWidth = 1.2
  ctx.stroke()

  // Lantai tatami di dalam ruangan
  const floorIn = o.y + o.h * 0.8
  const floorGradient = ctx.createLinearGradient(0, floorIn, 0, o.y + o.h)
  floorGradient.addColorStop(0, 'rgba(142,128,82,0.94)')
  floorGradient.addColorStop(0.45, 'rgba(91,82,52,0.94)')
  floorGradient.addColorStop(1, 'rgba(39,35,26,0.96)')
  ctx.fillStyle = floorGradient
  ctx.fillRect(o.x, floorIn, o.w, o.h * 0.2)
  ctx.strokeStyle = 'rgba(26,16,14,0.65)'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(o.x, floorIn)
  ctx.lineTo(o.x + o.w, floorIn)
  ctx.stroke()
  ctx.strokeStyle = 'rgba(20,14,12,0.32)'
  ctx.lineWidth = 1
  for (let y = floorIn + 6; y < o.y + o.h; y += 6) {
    ctx.beginPath()
    ctx.moveTo(o.x, y)
    ctx.lineTo(o.x + o.w, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(20,14,12,0.5)'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  ctx.moveTo(o.x + o.w / 2, floorIn)
  ctx.lineTo(o.x + o.w / 2, o.y + o.h)
  ctx.stroke()

  // Meja rendah & alas teh sebagai siluet hangat
  const tableW = Math.max(24, o.w * 0.26)
  const tableH = Math.max(4, o.h * 0.075)
  const tableX = winX - tableW / 2
  const tableY = floorIn - tableH
  ctx.fillStyle = 'rgba(46,22,18,0.62)'
  roundedRect(ctx, tableX, tableY, tableW, tableH, 2)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,228,178,0.55)'
  ctx.fillRect(tableX + 2, tableY, tableW - 4, 1.1)
  ctx.fillStyle = 'rgba(38,18,16,0.55)'
  ctx.fillRect(tableX + tableW * 0.14, tableY + tableH, 3, floorIn - tableY - tableH + 3)
  ctx.fillRect(tableX + tableW * 0.82, tableY + tableH, 3, floorIn - tableY - tableH + 3)

  const lowerShade = ctx.createLinearGradient(0, o.y + o.h * 0.66, 0, o.y + o.h)
  lowerShade.addColorStop(0, 'rgba(42,16,20,0)')
  lowerShade.addColorStop(1, 'rgba(28,10,16,0.42)')
  ctx.fillStyle = lowerShade
  ctx.fillRect(o.x, o.y, o.w, o.h)
  ctx.restore()

  /* ---- Balkok atas & transom ---- */
  const topBeam = ctx.createLinearGradient(0, bodyTop, 0, o.y + 2)
  topBeam.addColorStop(0, '#472b28')
  topBeam.addColorStop(1, '#1a1017')
  ctx.fillStyle = topBeam
  ctx.fillRect(4, bodyTop + 1, w - 8, o.y - bodyTop)
  ctx.fillStyle = 'rgba(255,206,140,0.3)'
  ctx.fillRect(6, bodyTop + 2, w - 12, 1.2)

  // Rangkaian kisi kecil di transom
  ctx.strokeStyle = 'rgba(235,164,78,0.28)'
  ctx.lineWidth = 1
  const transomY = (bodyTop + o.y) / 2 + 0.5
  ctx.beginPath()
  ctx.moveTo(o.x + 4, transomY)
  ctx.lineTo(o.x + o.w - 4, transomY)
  ctx.stroke()
  for (let x = o.x + 28; x < o.x + o.w - 10; x += 28) {
    ctx.beginPath()
    ctx.moveTo(x, bodyTop + 5)
    ctx.lineTo(x, transomY - 1)
    ctx.stroke()
  }

  /* ---- Lantai tatami ---- */
  const floorY = o.y + o.h
  const floorH = h - floorY - 3
  const tatami = ctx.createLinearGradient(0, floorY, 0, floorY + floorH)
  tatami.addColorStop(0, '#857c4d')
  tatami.addColorStop(0.4, '#565233')
  tatami.addColorStop(1, '#24241a')
  ctx.fillStyle = tatami
  ctx.fillRect(4, floorY, w - 8, floorH)
  ctx.strokeStyle = 'rgba(20,14,12,0.55)'
  ctx.lineWidth = 1
  for (let y = floorY + 6; y < floorY + floorH; y += 6) {
    ctx.beginPath()
    ctx.moveTo(4, y)
    ctx.lineTo(w - 4, y)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(16,10,12,0.75)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(4, floorY)
  ctx.lineTo(w - 4, floorY)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(w / 2, floorY)
  ctx.lineTo(w / 2, h - 3)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,214,150,0.22)'
  ctx.fillRect(4, floorY + 0.8, w - 8, 1.2)

  /* ---- Atap kap bergaya pagoda ---- */
  ctx.beginPath()
  ctx.moveTo(0, roofH + 6)
  ctx.quadraticCurveTo(w * 0.11, roofH + 5, w * 0.16, 2)
  ctx.lineTo(w * 0.84, 2)
  ctx.quadraticCurveTo(w * 0.89, roofH + 5, w, roofH + 6)
  ctx.quadraticCurveTo(w * 0.8, roofH + 11, w * 0.68, roofH + 12)
  ctx.lineTo(w * 0.32, roofH + 12)
  ctx.quadraticCurveTo(w * 0.2, roofH + 11, 0, roofH + 6)
  ctx.closePath()
  const roof = ctx.createLinearGradient(0, 0, 0, roofH + 14)
  roof.addColorStop(0, '#6c3c3e')
  roof.addColorStop(0.45, '#3d222c')
  roof.addColorStop(1, '#1a101a')
  ctx.fillStyle = roof
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,208,144,0.55)'
  ctx.lineWidth = 1.4
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,228,180,0.68)'
  ctx.fillRect(w * 0.2, 3.2, w * 0.6, 1.8)

  // Kilau tepi badan
  roundedRect(ctx, 3.5, bodyTop + 0.5, w - 7, h - bodyTop - 3, 5)
  ctx.strokeStyle = 'rgba(235,164,78,0.28)'
  ctx.lineWidth = 1.2
  ctx.stroke()
}

function paintRoomDoor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cols: number,
  rows: number,
): void {
  const frame = Math.max(4.5, Math.min(w, h) * 0.052)
  const outer = ctx.createLinearGradient(0, 0, 0, h)
  outer.addColorStop(0, '#472a28')
  outer.addColorStop(0.5, '#2b181d')
  outer.addColorStop(1, '#170f16')
  roundedRect(ctx, 0, 0, w, h, 2.5)
  ctx.fillStyle = outer
  ctx.fill()

  // Kertas shoji
  const px = frame
  const py = frame
  const pw = w - frame * 2
  const ph = h - frame * 2
  const paper = ctx.createLinearGradient(0, py, 0, py + ph)
  paper.addColorStop(0, '#fff0d2')
  paper.addColorStop(0.42, '#f4c682')
  paper.addColorStop(0.82, '#d59155')
  paper.addColorStop(1, '#ad6a3e')
  roundedRect(ctx, px, py, pw, ph, 1.5)
  ctx.fillStyle = paper
  ctx.fill()

  ctx.save()
  roundedRect(ctx, px, py, pw, ph, 1.5)
  ctx.clip()
  const sheen = ctx.createLinearGradient(px, py, px + pw, py + ph)
  sheen.addColorStop(0, 'rgba(255,252,240,0.5)')
  sheen.addColorStop(0.45, 'rgba(255,246,222,0.05)')
  sheen.addColorStop(1, 'rgba(92,40,22,0.24)')
  ctx.fillStyle = sheen
  ctx.fillRect(px, py, pw, ph)

  const bar = ctx.createLinearGradient(px, 0, px + pw, 0)
  bar.addColorStop(0, 'rgba(62,32,22,0.72)')
  bar.addColorStop(0.5, 'rgba(44,22,18,0.82)')
  bar.addColorStop(1, 'rgba(62,32,22,0.72)')
  ctx.strokeStyle = bar
  ctx.lineWidth = Math.max(1.5, Math.min(pw, ph) * 0.022)
  for (let i = 1; i < cols; i += 1) {
    const x = px + (pw * i) / cols
    ctx.beginPath()
    ctx.moveTo(x, py)
    ctx.lineTo(x, py + ph)
    ctx.stroke()
  }
  for (let i = 1; i < rows; i += 1) {
    const y = py + (ph * i) / rows
    ctx.beginPath()
    ctx.moveTo(px, y)
    ctx.lineTo(px + pw, y)
    ctx.stroke()
  }
  ctx.restore()

  // Bingkai kayu
  roundedRect(ctx, 0.8, 0.8, w - 1.6, h - 1.6, 2.5)
  ctx.strokeStyle = 'rgba(16,9,13,0.92)'
  ctx.lineWidth = 2.2
  ctx.stroke()
  roundedRect(ctx, frame - 1.2, frame - 1.2, pw + 2.4, ph + 2.4, 1.8)
  ctx.strokeStyle = 'rgba(255,224,172,0.35)'
  ctx.lineWidth = 0.9
  ctx.stroke()
}

function createRoomVariant(variant: RoomVariant, density: number): RoomVariantSprite {
  const spec = ROOM_SPECS[variant]
  const base = createLayer(spec.w, spec.h, density, (ctx) => paintRoomBase(ctx, spec))
  const doorW = spec.opening.w / 2
  const doorH = spec.opening.h
  const door = createLayer(doorW, doorH, density, (ctx) =>
    paintRoomDoor(ctx, doorW, doorH, spec.doorCols, spec.doorRows),
  )
  return {
    base: { ...base, opening: { ...spec.opening } },
    door,
  }
}

/* ------------------------------------------------------------------ */
/* Jembatan, lentera                                                   */
/* ------------------------------------------------------------------ */

function createBridgeSprite(density: number): Sprite {
  return createLayer(320, 72, density, (ctx) => {
    // Balok bawah
    roundedRect(ctx, 2, 50, 316, 8, 3)
    ctx.fillStyle = '#150d14'
    ctx.fill()
    ctx.fillStyle = 'rgba(235,164,78,0.16)'
    ctx.fillRect(8, 51, 304, 1)

    // Papan dek
    const deck = ctx.createLinearGradient(0, 38, 0, 50)
    deck.addColorStop(0, '#543029')
    deck.addColorStop(0.45, '#311b1f')
    deck.addColorStop(1, '#180e15')
    ctx.fillStyle = deck
    ctx.fillRect(0, 38, 320, 12)
    ctx.fillStyle = 'rgba(255,204,140,0.42)'
    ctx.fillRect(0, 38, 320, 1.6)
    ctx.strokeStyle = 'rgba(8,4,8,0.42)'
    ctx.lineWidth = 1
    for (let x = 10; x < 320; x += 13) {
      ctx.beginPath()
      ctx.moveTo(x, 39)
      ctx.lineTo(x, 50)
      ctx.stroke()
    }
    ctx.strokeStyle = 'rgba(255,214,160,0.14)'
    ctx.beginPath()
    ctx.moveTo(0, 49)
    ctx.lineTo(320, 49)
    ctx.stroke()

    // Tiang railing
    const posts: number[] = []
    for (let i = 0; i < 11; i += 1) {
      const x = 10 + i * 30
      posts.push(x)
      const postGradient = ctx.createLinearGradient(x, 17, x + 4.5, 17)
      postGradient.addColorStop(0, '#1a1018')
      postGradient.addColorStop(0.5, '#4b2c28')
      postGradient.addColorStop(1, '#190f16')
      ctx.fillStyle = postGradient
      ctx.fillRect(x, 17, 4.5, 23)
      ctx.fillStyle = 'rgba(255,208,148,0.38)'
      ctx.fillRect(x, 16, 4.5, 1.6)
    }

    // Diagonal brace tipis
    ctx.strokeStyle = 'rgba(255,204,140,0.14)'
    ctx.lineWidth = 1.2
    for (let i = 0; i < posts.length - 1; i += 1) {
      ctx.beginPath()
      ctx.moveTo(posts[i] + 2.2, 27)
      ctx.lineTo(posts[i + 1] + 2.2, 39)
      ctx.stroke()
    }

    // Pegangan atas & tengah
    const rail = ctx.createLinearGradient(0, 13, 0, 20)
    rail.addColorStop(0, '#633a2f')
    rail.addColorStop(0.45, '#36201f')
    rail.addColorStop(1, '#1c1118')
    roundedRect(ctx, 0, 13, 320, 6.5, 3)
    ctx.fillStyle = rail
    ctx.fill()
    ctx.fillStyle = 'rgba(255,214,154,0.5)'
    ctx.fillRect(5, 14.2, 310, 1.2)
    ctx.fillStyle = 'rgba(45,26,24,0.92)'
    ctx.fillRect(4, 27, 312, 2.4)

    // Lentera kecil di jembatan
    for (const lx of [102, 218]) {
      const glow = ctx.createRadialGradient(lx, 36, 0, lx, 36, 22)
      glow.addColorStop(0, 'rgba(255,188,104,0.38)')
      glow.addColorStop(1, 'rgba(235,164,78,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(lx, 36, 22, 0, TAU)
      ctx.fill()
      ctx.strokeStyle = 'rgba(235,180,110,0.7)'
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(lx, 20)
      ctx.lineTo(lx, 28)
      ctx.stroke()
      const body = ctx.createLinearGradient(0, 28, 0, 42)
      body.addColorStop(0, '#ffe8bc')
      body.addColorStop(0.5, '#f0a852')
      body.addColorStop(1, '#a74d25')
      roundedRect(ctx, lx - 4.2, 28, 8.4, 14, 4.2)
      ctx.fillStyle = body
      ctx.fill()
      ctx.fillStyle = '#331d1a'
      ctx.fillRect(lx - 5, 27, 10, 2.4)
      ctx.fillRect(lx - 5, 40.6, 10, 2.4)
    }
  })
}

function createLanternSprite(density: number): Sprite {
  return createLayer(28, 56, density, (ctx) => {
    // Tali
    ctx.strokeStyle = 'rgba(236,186,120,0.72)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(14, 0)
    ctx.lineTo(14, 9)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(235,164,78,0.6)'
    ctx.lineWidth = 1.1
    ctx.beginPath()
    ctx.arc(14, 3.2, 2.4, 0, TAU)
    ctx.stroke()

    // Tutup atas
    roundedRect(ctx, 8.2, 8.2, 11.6, 5, 2)
    const cap = ctx.createLinearGradient(0, 8, 0, 13)
    cap.addColorStop(0, '#5a3828')
    cap.addColorStop(1, '#22141a')
    ctx.fillStyle = cap
    ctx.fill()
    ctx.strokeStyle = 'rgba(235,164,78,0.5)'
    ctx.lineWidth = 0.8
    ctx.stroke()

    // Badan lentera
    roundedRect(ctx, 8.8, 12.4, 10.4, 26, 5.2)
    const body = ctx.createLinearGradient(0, 12, 0, 39)
    body.addColorStop(0, '#fff2ce')
    body.addColorStop(0.45, '#f5b35b')
    body.addColorStop(1, '#b45225')
    ctx.fillStyle = body
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,236,196,0.42)'
    ctx.lineWidth = 0.8
    ctx.stroke()

    // Rusuk lentera
    ctx.strokeStyle = 'rgba(104,50,22,0.42)'
    ctx.lineWidth = 0.8
    for (const x of [11.6, 14, 16.4]) {
      ctx.beginPath()
      ctx.moveTo(x, 14)
      ctx.lineTo(x, 37)
      ctx.stroke()
    }

    // Tutup bawah & rumbai
    roundedRect(ctx, 8.2, 37, 11.6, 5, 2)
    ctx.fillStyle = cap
    ctx.fill()
    ctx.strokeStyle = 'rgba(235,164,78,0.5)'
    ctx.lineWidth = 0.8
    ctx.stroke()
    ctx.strokeStyle = 'rgba(235,164,78,0.7)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.moveTo(14, 42)
    ctx.lineTo(14, 50)
    ctx.stroke()
    ctx.fillStyle = '#f5b35b'
    ctx.beginPath()
    ctx.arc(14, 51.2, 1.6, 0, TAU)
    ctx.fill()
  })
}

/* ------------------------------------------------------------------ */
/* Builder utama                                                       */
/* ------------------------------------------------------------------ */

export function buildSpriteSet(density: number): SpriteSet {
  const glows: Record<GlowKind, Sprite> = {
    warm: createGlowSprite('warm', density),
    gold: createGlowSprite('gold', density),
    crimson: createGlowSprite('crimson', density),
    cool: createGlowSprite('cool', density),
  }

  return {
    density,
    tiers: TIER_SPECS.map((spec) => createFloorSprite(spec, density)),
    rooms: {
      large: createRoomVariant('large', density),
      medium: createRoomVariant('medium', density),
      small: createRoomVariant('small', density),
    },
    bridge: createBridgeSprite(density),
    lantern: createLanternSprite(density),
    moon: createMoonSprite(density),
    beam: createBeamSprite(density),
    fogCool: createFogSprite([92, 72, 152], 19, density),
    fogWarm: createFogSprite([226, 144, 94], 47, density),
    fogCrimson: createFogSprite([153, 27, 27], 71, density),
    glows,
  }
}
