import noiseUrl from '../../assets/noise.svg'

/**
 * Latar global: kedalaman ruang gelap, kisi shoji tipis, glow lentera,
 * dan grain halus. Fixed + pointer-events-none supaya tidak mengganggu scroll.
 */
export function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-void"
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#09070d] via-[#0d0911] to-[#161018]" />

      {/* Glow lentera utama */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_82%_-6%,rgba(235,164,78,0.18),transparent_62%),radial-gradient(ellipse_52%_42%_at_4%_36%,rgba(166,61,64,0.12),transparent_64%),radial-gradient(ellipse_85%_45%_at_50%_112%,rgba(217,155,82,0.16),transparent_68%)]" />

      {/* Kisi shoji yang memudar ke tepi */}
      <div className="shoji-grid absolute inset-0 opacity-55 [mask-image:radial-gradient(ellipse_at_center,black_28%,transparent_92%)]" />

      {/* Garis vertikal tiang kayu di tepi konten */}
      <div className="absolute inset-y-0 left-[max(1.5rem,calc(50%-41rem))] hidden w-px bg-gradient-to-b from-transparent via-amber-warm/15 to-transparent xl:block" />
      <div className="absolute inset-y-0 right-[max(1.5rem,calc(50%-41rem))] hidden w-px bg-gradient-to-b from-transparent via-amber-warm/15 to-transparent xl:block" />

      {/* Cahaya atas & bawah */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#060409]/80 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#08060b]/85 to-transparent" />

      {/* Grain halus */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-soft-light"
        style={{ backgroundImage: `url(${noiseUrl})`, backgroundSize: '240px 240px' }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(5,3,8,0.55)_100%)]" />
    </div>
  )
}
