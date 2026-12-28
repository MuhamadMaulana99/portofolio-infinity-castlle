import { motion, useReducedMotion } from 'framer-motion'
import { Cpu, Gauge, Layers } from 'lucide-react'
import { extraTools, skillGroups } from '../../data/portfolio'
import type { SkillIcon } from '../../data/portfolio'
import { EASE_SHOJI } from '../../utils/motion'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

const groupIcons: Record<SkillIcon, typeof Layers> = {
  layers: Layers,
  cpu: Cpu,
  gauge: Gauge,
}

interface SkillBarProps {
  name: string
  level: number
  description: string
  delay: number
}

function SkillBar({ name, level, description, delay }: SkillBarProps) {
  const reduceMotion = useReducedMotion()

  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-cream">{name}</span>
        <span className="font-display text-sm font-semibold text-amber-glow">{level}%</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream/[0.07]"
        role="progressbar"
        aria-label={`${name} ${level}%`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={level}
      >
        <motion.div
          className="h-full origin-left rounded-full bg-gradient-to-r from-[#b97a3c] via-amber-warm to-[#f3c37e] shadow-[0_0_14px_rgba(235,164,78,0.35)]"
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: level / 100 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{
            duration: reduceMotion ? 0 : 1.1,
            delay: reduceMotion ? 0 : delay,
            ease: EASE_SHOJI,
          }}
        />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-cream/55">{description}</p>
    </li>
  )
}

export function Skills() {
  return (
    <section id="skills" className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading
          floor="Lantai 02"
          eyebrow="Skills"
          title={
            <>
              Perangkat yang saya pakai untuk{' '}
              <span className="text-amber-glow">membangun.</span>
            </>
          }
          description="Kombinasi fondasi web yang kuat, framework modern, dan kebiasaan menjaga performa sejak baris kode pertama."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {skillGroups.map((group, index) => {
            const Icon = groupIcons[group.icon]
            return (
              <Reveal key={group.id} delay={index * 0.09} className="h-full">
                <article className="wood-panel group relative flex h-full flex-col overflow-hidden rounded-3xl border border-amber-warm/15 p-6 transition-[border-color,transform] duration-500 ease-shoji hover:-translate-y-1 hover:border-amber-glow/30 sm:p-7">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.14),transparent_65%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-amber-warm/25 bg-amber-glow/[0.08] text-amber-glow">
                      <Icon size={19} aria-hidden="true" />
                    </span>
                    <span className="font-display text-xs font-semibold tracking-[0.22em] text-cream/25">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="relative mt-5 font-display text-xl font-semibold text-cream">
                    {group.title}
                  </h3>
                  <p className="relative mt-2 text-[13px] leading-relaxed text-cream/60">
                    {group.subtitle}
                  </p>

                  <ul className="relative mt-6 flex flex-1 flex-col gap-5">
                    {group.skills.map((skill, skillIndex) => (
                      <SkillBar
                        key={skill.name}
                        name={skill.name}
                        level={skill.level}
                        description={skill.description}
                        delay={0.15 + skillIndex * 0.12}
                      />
                    ))}
                  </ul>
                </article>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={0.1} className="mt-8">
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-warm/12 bg-[#110c15]/60 px-5 py-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="shrink-0 text-[10px] font-bold tracking-[0.26em] text-cream/50 uppercase">
              Juga nyaman dengan
            </p>
            <div className="flex flex-wrap gap-2">
              {extraTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-cream/10 bg-cream/[0.035] px-3 py-1.5 text-xs font-medium text-cream/65 transition-colors duration-300 hover:border-amber-glow/35 hover:text-amber-glow"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
