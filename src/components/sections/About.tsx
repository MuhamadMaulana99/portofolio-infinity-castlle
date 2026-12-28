import { Accessibility, Gauge, Sparkles } from 'lucide-react'
import { profile } from '../../data/portfolio'
import { MonogramCrest } from '../ui/MonogramCrest'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

const valueIcons = {
  gauge: Gauge,
  accessibility: Accessibility,
  sparkles: Sparkles,
} as const

export function About() {
  return (
    <section id="about" className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          floor="Lantai 01"
          eyebrow="About"
          title={
            <>
              Di balik layar,{' '}
              <span className="text-amber-glow">saya merakit pengalaman.</span>
            </>
          }
          description="Bukan sekadar membuat tampilan terlihat bagus — saya memikirkan bagaimana rasanya dipakai, seberapa cepat ia terbuka, dan seberapa mudah ia dirawat."
        />

        <div className="mt-12 grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <Reveal>
            <MonogramCrest />
          </Reveal>

          <Reveal delay={0.1} className="h-full">
            <div className="wood-panel relative flex h-full flex-col overflow-hidden rounded-3xl border border-amber-warm/15 p-6 sm:p-8 lg:p-10">
              <div
                aria-hidden="true"
                className="shoji-grid pointer-events-none absolute inset-y-0 right-0 w-28 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.16),transparent_66%)] blur-2xl"
              />

              <div className="relative">
                <p className="text-[10px] font-bold tracking-[0.28em] text-amber-glow uppercase">
                  Halo, saya Maulana
                </p>
                <h3 className="mt-4 font-display text-[1.45rem] leading-snug font-semibold text-cream sm:text-[1.8rem]">
                  Frontend developer yang percaya bahwa{' '}
                  <span className="text-amber-glow">detail kecil</span> menentukan bagaimana
                  sebuah produk terasa.
                </h3>

                <div className="mt-5 space-y-4 text-sm leading-relaxed text-cream-dim sm:text-[15px]">
                  {profile.bio.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                  ))}
                </div>

                <div
                  aria-hidden="true"
                  className="my-7 h-px bg-gradient-to-r from-amber-warm/25 via-amber-warm/10 to-transparent"
                />

                <ul className="space-y-4">
                  {profile.values.map((value) => {
                    const Icon = valueIcons[value.icon]
                    return (
                      <li key={value.title} className="flex gap-3.5">
                        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-amber-warm/20 bg-amber-glow/[0.07] text-amber-glow">
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-cream">{value.title}</p>
                          <p className="mt-1 text-[13px] leading-relaxed text-cream/55">
                            {value.description}
                          </p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-5">
          {profile.stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.08} className="h-full">
              <div className="wood-panel group relative h-full overflow-hidden rounded-2xl border border-amber-warm/12 p-6 transition-colors duration-500 hover:border-amber-glow/30">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-glow/50 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
                <p className="text-gradient-amber font-display text-4xl font-semibold sm:text-[2.6rem]">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-semibold text-cream">{stat.label}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-cream/60">{stat.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
