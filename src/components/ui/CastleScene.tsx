import { useId } from 'react'
import type { ReactNode } from 'react'

interface FloorSpec {
  eaveY: number
  halfW: number
  roofH: number
  wallBottom: number
  wallHalfW: number
  cols: number
  rows: number
  litChance: number
}

interface WindowIds {
  lit: string
  dim: string
}

interface TowerProps {
  cx: number
  floors: FloorSpec[]
  far?: boolean
  opacity?: number
  prefix: string
  windowIds: WindowIds
  roofFill: string
  farRoofFill: string
  wallFill: string
  farWallFill: string
}

const MAIN_FLOORS: FloorSpec[] = [
  { eaveY: 104, halfW: 58, roofH: 26, wallBottom: 146, wallHalfW: 30, cols: 2, rows: 1, litChance: 0.35 },
  { eaveY: 166, halfW: 84, roofH: 32, wallBottom: 216, wallHalfW: 46, cols: 3, rows: 1, litChance: 0.4 },
  { eaveY: 236, halfW: 112, roofH: 36, wallBottom: 294, wallHalfW: 64, cols: 4, rows: 1, litChance: 0.45 },
  { eaveY: 314, halfW: 146, roofH: 40, wallBottom: 382, wallHalfW: 86, cols: 5, rows: 1, litChance: 0.5 },
  { eaveY: 404, halfW: 168, roofH: 46, wallBottom: 486, wallHalfW: 116, cols: 6, rows: 2, litChance: 0.58 },
]

const LEFT_TOWER: FloorSpec[] = [
  { eaveY: 262, halfW: 30, roofH: 18, wallBottom: 300, wallHalfW: 18, cols: 1, rows: 1, litChance: 0.3 },
  { eaveY: 318, halfW: 46, roofH: 22, wallBottom: 364, wallHalfW: 26, cols: 2, rows: 1, litChance: 0.3 },
  { eaveY: 384, halfW: 64, roofH: 26, wallBottom: 438, wallHalfW: 38, cols: 3, rows: 1, litChance: 0.35 },
  { eaveY: 462, halfW: 80, roofH: 30, wallBottom: 548, wallHalfW: 50, cols: 4, rows: 2, litChance: 0.35 },
]

const RIGHT_TOWER: FloorSpec[] = [
  { eaveY: 298, halfW: 28, roofH: 18, wallBottom: 334, wallHalfW: 17, cols: 1, rows: 1, litChance: 0.3 },
  { eaveY: 352, halfW: 42, roofH: 22, wallBottom: 398, wallHalfW: 25, cols: 2, rows: 1, litChance: 0.3 },
  { eaveY: 420, halfW: 60, roofH: 26, wallBottom: 474, wallHalfW: 36, cols: 3, rows: 1, litChance: 0.35 },
  { eaveY: 498, halfW: 78, roofH: 30, wallBottom: 574, wallHalfW: 48, cols: 4, rows: 2, litChance: 0.35 },
]

/** Atap pagoda dengan ujung eaves melengkung ke atas. */
function roofPath(cx: number, y: number, halfW: number, roofH: number): string {
  const topHalf = Math.max(halfW * 0.34, 9)
  const tipX = halfW + 20
  const tipY = y - 10
  return [
    `M ${cx - topHalf} ${y - roofH}`,
    `L ${cx + topHalf} ${y - roofH}`,
    `C ${cx + topHalf + 14} ${y - roofH * 0.52}, ${cx + halfW * 0.7} ${y - 4}, ${cx + tipX} ${tipY}`,
    `Q ${cx + halfW + 10} ${y + 6}, ${cx + halfW * 0.7} ${y + 10}`,
    `Q ${cx + halfW * 0.4} ${y + 11}, ${cx + halfW * 0.3} ${y + 13}`,
    `L ${cx - halfW * 0.3} ${y + 13}`,
    `Q ${cx - halfW * 0.4} ${y + 11}, ${cx - halfW * 0.7} ${y + 10}`,
    `Q ${cx - halfW - 10} ${y + 6}, ${cx - tipX} ${tipY}`,
    `C ${cx - halfW * 0.7} ${y - 4}, ${cx - topHalf - 14} ${y - roofH * 0.52}, ${cx - topHalf} ${y - roofH}`,
    'Z',
  ].join(' ')
}

function pseudoRandom(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function Tower({
  cx,
  floors,
  far = false,
  opacity = 1,
  prefix,
  windowIds,
  roofFill,
  farRoofFill,
  wallFill,
  farWallFill,
}: TowerProps) {
  return (
    <g opacity={opacity}>
      {floors.map((floor, floorIndex) => {
        const wallTop = floor.eaveY + 6
        const wallHeight = Math.max(floor.wallBottom - wallTop, 10)
        const padX = Math.max(6, floor.wallHalfW * 0.12)
        const padTop = 12
        const padBottom = 10
        const gapX = 5
        const gapY = 6
        const innerW = floor.wallHalfW * 2 - padX * 2
        const windowW = (innerW - gapX * (floor.cols - 1)) / floor.cols
        const innerH = Math.max(wallHeight - padTop - padBottom, 8)
        const windowH = (innerH - gapY * (floor.rows - 1)) / floor.rows
        const ridgeY = floor.eaveY - floor.roofH
        const topHalf = Math.max(floor.halfW * 0.34, 9)
        const postStep = (floor.wallHalfW * 2) / Math.max(floor.cols * 2, 2)

        const windows: ReactNode[] = []
        for (let row = 0; row < floor.rows; row += 1) {
          for (let col = 0; col < floor.cols; col += 1) {
            const seed =
              (floorIndex + 1) * 17.13 +
              (row + 1) * 41.7 +
              (col + 1) * 9.31 +
              cx * 0.071 +
              prefix.length * 2.3
            const lit = pseudoRandom(seed) < floor.litChance
            const x = cx - floor.wallHalfW + padX + col * (windowW + gapX)
            const y = wallTop + padTop + row * (windowH + gapY)
            const centerX = x + windowW / 2
            const centerY = y + windowH / 2

            windows.push(
              <g key={`${prefix}-${floorIndex}-w-${row}-${col}`}>
                <rect
                  x={x}
                  y={y}
                  width={windowW}
                  height={windowH}
                  rx={Math.min(1.8, windowW * 0.08)}
                  fill={lit ? `url(#${windowIds.lit})` : `url(#${windowIds.dim})`}
                  opacity={lit ? (far ? 0.62 : 0.95) : far ? 0.55 : 0.85}
                />
                {lit && !far ? (
                  <rect
                    x={x}
                    y={y}
                    width={windowW}
                    height={windowH}
                    rx={1.8}
                    fill="none"
                    stroke="rgba(255,228,178,0.4)"
                    strokeWidth="0.6"
                  />
                ) : null}
                <line
                  x1={centerX}
                  y1={y}
                  x2={centerX}
                  y2={y + windowH}
                  stroke={lit ? 'rgba(64,30,18,0.55)' : 'rgba(235,164,78,0.12)'}
                  strokeWidth={Math.min(1.3, windowW * 0.09)}
                />
                {windowH > 15 ? (
                  <line
                    x1={x}
                    y1={centerY}
                    x2={x + windowW}
                    y2={centerY}
                    stroke={lit ? 'rgba(64,30,18,0.5)' : 'rgba(235,164,78,0.1)'}
                    strokeWidth="0.8"
                  />
                ) : null}
              </g>,
            )
          }
        }

        return (
          <g key={`${prefix}-${floorIndex}`}>
            {/* Dinding */}
            <rect
              x={cx - floor.wallHalfW}
              y={wallTop}
              width={floor.wallHalfW * 2}
              height={wallHeight}
              fill={far ? farWallFill : wallFill}
            />
            <line
              x1={cx - floor.wallHalfW}
              y1={wallTop}
              x2={cx - floor.wallHalfW}
              y2={floor.wallBottom}
              stroke={far ? 'rgba(235,164,78,0.14)' : 'rgba(235,164,78,0.32)'}
              strokeWidth="1"
            />
            <line
              x1={cx + floor.wallHalfW}
              y1={wallTop}
              x2={cx + floor.wallHalfW}
              y2={floor.wallBottom}
              stroke={far ? 'rgba(235,164,78,0.14)' : 'rgba(235,164,78,0.32)'}
              strokeWidth="1"
            />

            {/* Jendela shoji */}
            {windows}

            {/* Balkon / railing tipis di bawah atap */}
            {!far ? (
              <g stroke="rgba(235,164,78,0.34)" strokeWidth="1">
                <line
                  x1={cx - floor.wallHalfW - 5}
                  y1={wallTop + 2}
                  x2={cx + floor.wallHalfW + 5}
                  y2={wallTop + 2}
                />
                {Array.from({ length: floor.cols * 2 + 1 }).map((_, index) => (
                  <line
                    key={index}
                    x1={cx - floor.wallHalfW + index * postStep}
                    y1={wallTop + 2}
                    x2={cx - floor.wallHalfW + index * postStep}
                    y2={wallTop + 9}
                    opacity="0.65"
                  />
                ))}
              </g>
            ) : null}

            {/* Atap */}
            <path
              d={roofPath(cx, floor.eaveY, floor.halfW, floor.roofH)}
              fill={far ? farRoofFill : roofFill}
              stroke={far ? 'rgba(235,164,78,0.14)' : 'rgba(235,164,78,0.28)'}
              strokeWidth="1"
            />

            {/* Garis ridge dengan sorotan lentera */}
            <line
              x1={cx - topHalf}
              y1={ridgeY + 1.5}
              x2={cx + topHalf}
              y2={ridgeY + 1.5}
              stroke={far ? 'rgba(235,164,78,0.22)' : 'rgba(255,208,145,0.62)'}
              strokeWidth={far ? 1.2 : 2}
              strokeLinecap="round"
            />

            {/* Rusuk atap */}
            <g
              stroke={far ? 'rgba(235,164,78,0.06)' : 'rgba(235,164,78,0.13)'}
              strokeWidth="1"
            >
              {[-0.62, -0.32, 0, 0.32, 0.62].map((offset, index) => (
                <line
                  key={index}
                  x1={cx + offset * topHalf}
                  y1={ridgeY + 2}
                  x2={cx + offset * floor.halfW * 1.48}
                  y2={floor.eaveY + 3}
                />
              ))}
            </g>

            {/* Bayangan bawah eaves */}
            <path
              d={`M ${cx - floor.halfW * 0.68} ${floor.eaveY + 7.5} Q ${cx} ${floor.eaveY + 12} ${cx + floor.halfW * 0.68} ${floor.eaveY + 7.5}`}
              fill="none"
              stroke="rgba(0,0,0,0.42)"
              strokeWidth="1.6"
            />
          </g>
        )
      })}
    </g>
  )
}

function HangingLantern({
  x,
  y,
  size,
  delay = 0,
  bodyFill,
  haloFill,
}: {
  x: number
  y: number
  size: number
  delay?: number
  bodyFill: string
  haloFill: string
}) {
  const bodyTop = y + 8
  const bodyHeight = size * 1.55
  const bodyWidth = size * 0.95
  const centerY = bodyTop + bodyHeight / 2

  return (
    <g
      className="lantern-flicker"
      style={{ animationDelay: `${delay}s` }}
    >
      <line x1={x} y1={y} x2={x} y2={bodyTop} stroke="rgba(217,155,82,0.55)" strokeWidth="1" />
      <circle cx={x} cy={centerY} r={size * 2.7} fill={haloFill} />
      <rect
        x={x - bodyWidth / 2}
        y={bodyTop}
        width={bodyWidth}
        height={bodyHeight}
        rx={bodyWidth / 2}
        fill={bodyFill}
      />
      <rect
        x={x - bodyWidth * 0.62}
        y={bodyTop - 1.5}
        width={bodyWidth * 1.24}
        height={size * 0.26}
        rx="1.4"
        fill="#3a2219"
      />
      <rect
        x={x - bodyWidth * 0.62}
        y={bodyTop + bodyHeight - size * 0.12}
        width={bodyWidth * 1.24}
        height={size * 0.26}
        rx="1.4"
        fill="#3a2219"
      />
      <line
        x1={x - bodyWidth * 0.22}
        y1={bodyTop + 2}
        x2={x - bodyWidth * 0.22}
        y2={bodyTop + bodyHeight - 2}
        stroke="rgba(122,59,24,0.5)"
        strokeWidth="0.7"
      />
      <line
        x1={x + bodyWidth * 0.22}
        y1={bodyTop + 2}
        x2={x + bodyWidth * 0.22}
        y2={bodyTop + bodyHeight - 2}
        stroke="rgba(122,59,24,0.5)"
        strokeWidth="0.7"
      />
    </g>
  )
}

const EMBERS = [
  { x: 122, y: 250, r: 1.7, delay: 0, duration: 6.5 },
  { x: 196, y: 300, r: 1.3, delay: 1.1, duration: 7.4 },
  { x: 244, y: 184, r: 1.5, delay: 2.3, duration: 5.8 },
  { x: 330, y: 248, r: 1.2, delay: 0.6, duration: 8.2 },
  { x: 390, y: 206, r: 1.6, delay: 1.8, duration: 6.9 },
  { x: 430, y: 310, r: 1.4, delay: 3.1, duration: 7.7 },
  { x: 166, y: 430, r: 1.5, delay: 2.6, duration: 6.2 },
  { x: 364, y: 472, r: 1.3, delay: 0.2, duration: 8.6 },
  { x: 292, y: 332, r: 1.2, delay: 3.8, duration: 7.1 },
  { x: 470, y: 396, r: 1.8, delay: 1.4, duration: 6.4 },
  { x: 72, y: 352, r: 1.3, delay: 2.0, duration: 7.9 },
  { x: 514, y: 250, r: 1.2, delay: 0.9, duration: 8.8 },
]

export function CastleScene({ className = '' }: { className?: string }) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '')
  const id = (name: string) => `${name}-${uid}`

  const url = (name: string) => `url(#${id(name)})`
  const windowIds: WindowIds = { lit: id('window-lit'), dim: id('window-dim') }

  return (
    <svg
      viewBox="0 0 560 720"
      className={className}
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={id('moon-halo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.34" />
          <stop offset="45%" stopColor="#d99b52" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#d99b52" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('moon-disc')} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor="#ffe6bd" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#eba44e" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#a63d40" stopOpacity="0.3" />
        </radialGradient>
        <linearGradient id={id('roof-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#43282a" />
          <stop offset="46%" stopColor="#27161b" />
          <stop offset="100%" stopColor="#120b11" />
        </linearGradient>
        <linearGradient id={id('far-roof-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#231724" />
          <stop offset="100%" stopColor="#0e0a15" />
        </linearGradient>
        <linearGradient id={id('wall-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#301c1f" />
          <stop offset="100%" stopColor="#180e14" />
        </linearGradient>
        <linearGradient id={id('far-wall-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d1421" />
          <stop offset="100%" stopColor="#0f0b15" />
        </linearGradient>
        <linearGradient id={id('base-grad')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#28181b" />
          <stop offset="100%" stopColor="#0f0a11" />
        </linearGradient>
        <linearGradient id={id('window-lit')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe6b8" />
          <stop offset="52%" stopColor="#eba44e" />
          <stop offset="100%" stopColor="#b65f2b" />
        </linearGradient>
        <linearGradient id={id('window-dim')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2c1d25" />
          <stop offset="100%" stopColor="#191018" />
        </linearGradient>
        <linearGradient id={id('lantern-body')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe0a4" />
          <stop offset="50%" stopColor="#eba44e" />
          <stop offset="100%" stopColor="#b15a29" />
        </linearGradient>
        <radialGradient id={id('lantern-halo')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f6b865" stopOpacity="0.62" />
          <stop offset="45%" stopColor="#eba44e" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('mist')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4a2c3d" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#2b1b2d" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#1a1220" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('fog-warm')} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#eba44e" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#eba44e" stopOpacity="0" />
        </radialGradient>
        <filter id={id('soft-glow')} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {/* Bulan hangat & halo di belakang istana */}
      <circle cx="306" cy="156" r="188" fill={url('moon-halo')} />
      <circle cx="306" cy="156" r="86" fill={url('moon-disc')} opacity="0.62" />
      <circle
        cx="306"
        cy="156"
        r="104"
        fill="none"
        stroke="rgba(235,164,78,0.18)"
        strokeWidth="1"
        strokeDasharray="2 9"
      />

      {/* Menara kiri (lebih jauh) */}
      <Tower
        cx={92}
        floors={LEFT_TOWER}
        far
        opacity={0.86}
        prefix="left"
        windowIds={windowIds}
        roofFill={url('roof-grad')}
        farRoofFill={url('far-roof-grad')}
        wallFill={url('wall-grad')}
        farWallFill={url('far-wall-grad')}
      />
      {/* Spire menara kiri */}
      <line x1="92" y1="226" x2="92" y2="248" stroke="#d99b52" strokeWidth="2" strokeLinecap="round" />
      <circle cx="92" cy="223" r="3" fill="#eba44e" filter={url('soft-glow')} />

      {/* Menara kanan (lebih jauh) */}
      <Tower
        cx={462}
        floors={RIGHT_TOWER}
        far
        opacity={0.8}
        prefix="right"
        windowIds={windowIds}
        roofFill={url('roof-grad')}
        farRoofFill={url('far-roof-grad')}
        wallFill={url('wall-grad')}
        farWallFill={url('far-wall-grad')}
      />
      <line x1="462" y1="262" x2="462" y2="284" stroke="#d99b52" strokeWidth="2" strokeLinecap="round" />
      <circle cx="462" cy="259" r="3" fill="#eba44e" filter={url('soft-glow')} />

      {/* Jembatan gantung antar menara */}
      <g fill="none" strokeLinecap="round">
        <path d="M 142 334 Q 170 350 200 340" stroke="#1d1319" strokeWidth="5.5" />
        <path d="M 142 334 Q 170 350 200 340" stroke="rgba(235,164,78,0.34)" strokeWidth="1.1" />
        <path d="M 362 336 Q 402 354 440 342" stroke="#1d1319" strokeWidth="5.5" />
        <path d="M 362 336 Q 402 354 440 342" stroke="rgba(235,164,78,0.34)" strokeWidth="1.1" />
        {/* Jembatan tipis di kejauhan */}
        <path d="M 18 300 Q 48 292 78 296" stroke="rgba(235,164,78,0.16)" strokeWidth="1.5" />
        <path d="M 480 320 Q 512 310 548 322" stroke="rgba(235,164,78,0.16)" strokeWidth="1.5" />
      </g>
      <circle cx="169" cy="346" r="5" fill={url('lantern-halo')} />
      <circle cx="169" cy="346" r="1.7" fill="#f6c377" />
      <circle cx="401" cy="350" r="5" fill={url('lantern-halo')} />
      <circle cx="401" cy="350" r="1.7" fill="#f6c377" />

      {/* Menara utama */}
      <Tower
        cx={280}
        floors={MAIN_FLOORS}
        prefix="main"
        windowIds={windowIds}
        roofFill={url('roof-grad')}
        farRoofFill={url('far-roof-grad')}
        wallFill={url('wall-grad')}
        farWallFill={url('far-wall-grad')}
      />

      {/* Aula dasar & gerbang bercahaya */}
      <g>
        <rect x="164" y="490" width="232" height="116" fill={url('base-grad')} />
        <line x1="156" y1="490" x2="404" y2="490" stroke="rgba(235,164,78,0.45)" strokeWidth="1.8" />
        <g stroke="rgba(235,164,78,0.3)" strokeWidth="1">
          {Array.from({ length: 15 }).map((_, index) => (
            <line
              key={index}
              x1={160 + index * 17.2}
              y1="490"
              x2={160 + index * 17.2}
              y2="499"
            />
          ))}
          <line x1="156" y1="499" x2="404" y2="499" />
        </g>

        {/* Panel shoji samping */}
        <rect x="182" y="520" width="48" height="70" rx="1.5" fill={url('window-lit')} opacity="0.42" />
        <rect x="330" y="520" width="48" height="70" rx="1.5" fill={url('window-lit')} opacity="0.36" />
        {[182, 330].map((panelX) => (
          <g key={panelX} stroke="rgba(30,15,16,0.6)" strokeWidth="1">
            <line x1={panelX + 16} y1="520" x2={panelX + 16} y2="590" />
            <line x1={panelX + 32} y1="520" x2={panelX + 32} y2="590" />
            <line x1={panelX} y1="543" x2={panelX + 48} y2="543" />
            <line x1={panelX} y1="566" x2={panelX + 48} y2="566" />
          </g>
        ))}

        {/* Gerbang utama */}
        <rect x="248" y="512" width="64" height="82" rx="2" fill={url('window-lit')} opacity="0.92" />
        <g stroke="rgba(58,27,17,0.62)" strokeWidth="1.4">
          <line x1="264" y1="512" x2="264" y2="594" />
          <line x1="280" y1="512" x2="280" y2="594" />
          <line x1="296" y1="512" x2="296" y2="594" />
          <line x1="248" y1="540" x2="312" y2="540" />
          <line x1="248" y1="568" x2="312" y2="568" />
        </g>
        <rect
          x="248"
          y="512"
          width="64"
          height="82"
          rx="2"
          fill="none"
          stroke="rgba(255,224,170,0.45)"
          strokeWidth="1.2"
        />
        {/* Tangga */}
        <path d="M 244 596 H 316 L 334 624 H 226 Z" fill="#150d14" stroke="rgba(235,164,78,0.18)" />
        <path d="M 252 600 H 308 M 246 608 H 314 M 238 616 H 322" stroke="rgba(235,164,78,0.15)" strokeWidth="1" />
      </g>

      {/* Spire utama */}
      <line x1="280" y1="24" x2="280" y2="84" stroke="#d99b52" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="270" y1="42" x2="290" y2="42" stroke="#eba44e" strokeWidth="2" strokeLinecap="round" />
      <line x1="273" y1="52" x2="287" y2="52" stroke="#eba44e" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="280" cy="20" r="10" fill={url('lantern-halo')} />
      <circle cx="280" cy="20" r="3.6" fill="#f6c377" />

      {/* Lentera gantung di ujung atap */}
      <HangingLantern x={202} y={92} size={8} delay={0.4} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={358} y={92} size={8} delay={1.3} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={176} y={154} size={10} delay={0.9} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={384} y={154} size={10} delay={2.1} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={148} y={224} size={11} delay={1.6} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={412} y={224} size={11} delay={0.2} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={114} y={302} size={12} delay={2.5} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={446} y={302} size={12} delay={1.1} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={92} y={392} size={13} delay={0.6} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={468} y={392} size={13} delay={1.9} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />

      {/* Lentera menara samping */}
      <HangingLantern x={156} y={306} size={9} delay={1.5} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={10} y={372} size={9} delay={2.8} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={522} y={340} size={9} delay={0.8} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />
      <HangingLantern x={540} y={408} size={10} delay={2.2} bodyFill={url('lantern-body')} haloFill={url('lantern-halo')} />

      {/* Kabut & cahaya hangat di dasar istana */}
      <ellipse cx="280" cy="566" rx="280" ry="58" fill={url('mist')} />
      <ellipse cx="84" cy="538" rx="170" ry="36" fill={url('mist')} opacity="0.75" />
      <ellipse cx="486" cy="552" rx="166" ry="38" fill={url('mist')} opacity="0.75" />
      <ellipse cx="280" cy="596" rx="164" ry="36" fill={url('fog-warm')} />
      <ellipse cx="280" cy="600" rx="250" ry="42" fill={url('mist')} opacity="0.6" />

      {/* Bara kecil yang berkelip */}
      {EMBERS.map((ember, index) => (
        <circle
          key={index}
          className="ember"
          cx={ember.x}
          cy={ember.y}
          r={ember.r}
          fill="#f6c377"
          style={{ animationDelay: `${ember.delay}s`, animationDuration: `${ember.duration}s` }}
        />
      ))}
    </svg>
  )
}
