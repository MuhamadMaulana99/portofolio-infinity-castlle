import { Flame } from 'lucide-react'
import { experiences } from '../../data/portfolio'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

export function Experience() {
  return (
    <section id="experience" className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          floor="Lantai 04"
          eyebrow="Experience"
          title={
            <>
              Perjalanan naik{' '}
              <span className="text-amber-glow">lantai demi lantai.</span>
            </>
          }
          description="Dari landing page pertama sampai produk yang dipakai banyak orang — setiap lantai mengajarkan cara membangun yang lebih baik."
        />

        <div className="relative mx-auto mt-14 max-w-4xl">
          {/* Garis vertikal antar lantai */}
          <div
            aria-hidden="true"
            className="absolute top-7 bottom-14 left-[22px] w-px bg-gradient-to-b from-amber-glow/60 via-amber-warm/25 to-transparent sm:left-[52px]"
          />

          <ol className="relative space-y-6 sm:space-y-7">
            {experiences.map((experience, index) => (
              <li key={experience.id}>
                <Reveal delay={index * 0.05}>
                  <article className="grid grid-cols-[44px_minmax(0,1fr)] gap-4 sm:grid-cols-[104px_minmax(0,1fr)] sm:gap-7">
                    {/* Penanda lantai */}
                    <div className="relative flex flex-col items-center pt-1.5">
                      <span
                        className={`relative z-10 flex size-9 items-center justify-center rounded-full border bg-[#1c1215] text-amber-glow shadow-[0_0_26px_rgba(235,164,78,0.28)] ${
                          experience.current
                            ? 'border-amber-glow/70'
                            : 'border-amber-warm/35'
                        }`}
                      >
                        {experience.current ? (
                          <span
                            aria-hidden="true"
                            className="absolute inline-flex size-full animate-ping rounded-full bg-amber-glow/15"
                          />
                        ) : null}
                        <Flame size={15} fill="currentColor" aria-hidden="true" />
                      </span>
                      <span className="mt-2.5 text-[9px] font-semibold tracking-[0.16em] text-cream/35 uppercase sm:text-[10px]">
                        Lantai
                      </span>
                      <span className="font-display text-lg leading-none font-semibold text-amber-glow sm:text-2xl">
                        {experience.floor}
                      </span>
                    </div>

                    {/* Kartu pengalaman */}
                    <div className="wood-panel group relative overflow-hidden rounded-2xl border border-amber-warm/12 p-5 transition-colors duration-500 hover:border-amber-glow/30 sm:p-7">
                      <div
                        aria-hidden="true"
                        className="shoji-grid pointer-events-none absolute inset-y-0 right-0 w-20 opacity-40 [mask-image:linear-gradient(to_left,black,transparent)]"
                      />

                      <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold tracking-[0.18em] uppercase">
                        <span className="text-amber-glow">{experience.period}</span>
                        <span aria-hidden="true" className="text-cream/20">
                          •
                        </span>
                        <span className="text-cream/55">{experience.type}</span>
                        {experience.current ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint-soft/25 bg-mint-soft/[0.07] px-2.5 py-1 text-[9px] font-bold tracking-[0.16em] text-mint-soft">
                            <span className="size-1.5 rounded-full bg-mint-soft" />
                            Saat ini
                          </span>
                        ) : null}
                      </div>

                      <h3 className="relative mt-3 font-display text-xl font-semibold text-cream sm:text-[1.45rem]">
                        {experience.role}
                      </h3>
                      <p className="relative mt-1.5 text-sm font-medium text-cream-dim">
                        {experience.company}
                        <span aria-hidden="true" className="mx-1.5 text-cream/25">
                          ·
                        </span>
                        {experience.location}
                      </p>

                      <p className="relative mt-4 text-sm leading-relaxed text-cream-dim">
                        {experience.summary}
                      </p>

                      <ul className="relative mt-4 space-y-2.5">
                        {experience.achievements.map((achievement) => (
                          <li
                            key={achievement}
                            className="flex gap-3 text-[13px] leading-relaxed text-cream/75 sm:text-sm"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-[7px] size-1.5 shrink-0 rounded-full bg-amber-glow/80"
                            />
                            <span>{achievement}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="relative mt-5 flex flex-wrap gap-2">
                        {experience.tech.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-amber-warm/15 bg-cream/[0.035] px-2.5 py-1 text-[11px] font-medium text-cream/65"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
