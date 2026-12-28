import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ArrowUpRight, Check, Code2, ExternalLink } from 'lucide-react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { projects } from '../../data/portfolio'
import type { Project } from '../../data/portfolio'
import { ProjectArtwork } from '../ui/ProjectArtwork'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const reduceMotion = useReducedMotion()
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const springTiltX = useSpring(tiltX, { stiffness: 180, damping: 22, mass: 0.5 })
  const springTiltY = useSpring(tiltY, { stiffness: 180, damping: 22, mass: 0.5 })

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    tiltY.set(px * 5)
    tiltX.set(-py * 4)
  }

  const handlePointerLeave = () => {
    tiltX.set(0)
    tiltY.set(0)
  }

  const number = String(index + 1).padStart(2, '0')

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX: springTiltX,
              rotateY: springTiltY,
              transformPerspective: 1400,
            }
      }
      className="group h-full [transform-style:preserve-3d]"
    >
      <article className="wood-panel relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-amber-warm/15 shadow-[0_25px_70px_-40px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow,transform] duration-700 ease-shoji group-hover:-translate-y-1.5 group-hover:border-amber-glow/35 group-hover:shadow-[0_32px_90px_-40px_rgba(235,164,78,0.3)] group-focus-within:border-amber-glow/35">
        {/* Pratinjau UI */}
        <div className="relative aspect-[16/10] overflow-hidden border-b border-amber-warm/10 bg-[#0b0810]">
          <ProjectArtwork
            kind={project.preview}
            className="absolute inset-0 h-full w-full transition-transform duration-[1100ms] ease-shoji group-hover:scale-[1.04] group-focus-within:scale-[1.04]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b0810]/85 via-[#0b0810]/20 to-transparent"
          />

          {/* Panel shoji yang bergeser saat hover/focus */}
          <div
            aria-hidden="true"
            className="shoji-panel pointer-events-none absolute inset-y-0 left-0 z-10 hidden w-1/2 -translate-x-[86%] border-r border-amber-warm/30 transition-transform duration-[1100ms] ease-shoji group-hover:-translate-x-[94%] group-focus-within:-translate-x-[94%] sm:block"
          >
            <span className="absolute top-1/2 right-0 h-12 w-[3px] -translate-y-1/2 rounded-full bg-amber-glow/75 shadow-[0_0_18px_rgba(235,164,78,0.75)]" />
          </div>
          <div
            aria-hidden="true"
            className="shoji-panel shoji-panel--right pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-1/2 translate-x-[86%] border-l border-amber-warm/30 transition-transform duration-[1100ms] ease-shoji group-hover:translate-x-[94%] group-focus-within:translate-x-[94%] sm:block"
          >
            <span className="absolute top-1/2 left-0 h-12 w-[3px] -translate-y-1/2 rounded-full bg-amber-glow/75 shadow-[0_0_18px_rgba(235,164,78,0.75)]" />
          </div>

          <span className="absolute top-4 left-4 z-20 inline-flex items-center gap-2 rounded-full border border-amber-warm/25 bg-[#0b0810]/75 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] text-cream/80 backdrop-blur-md">
            {number} <span className="text-amber-glow/70">/ 04</span>
          </span>
          <span className="absolute top-4 right-4 z-20 inline-flex items-center rounded-full border border-amber-warm/25 bg-[#0b0810]/75 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] text-amber-glow backdrop-blur-md">
            {project.year}
          </span>
        </div>

        {/* Konten kartu */}
        <div className="relative flex flex-1 flex-col p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold tracking-[0.22em] text-amber-glow/85 uppercase">
                {project.tagline}
              </p>
              <h3 className="mt-2 font-display text-[1.4rem] leading-tight font-semibold text-cream sm:text-2xl">
                {project.title}
              </h3>
            </div>
            <span className="hidden size-10 shrink-0 items-center justify-center rounded-full border border-amber-warm/20 bg-amber-glow/[0.06] text-amber-glow transition-[background-color,transform,border-color] duration-500 ease-shoji group-hover:rotate-45 group-hover:border-amber-glow/50 group-hover:bg-amber-glow/15 sm:inline-flex">
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-cream-dim">{project.description}</p>

          <ul className="mt-4 flex flex-col gap-2">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="flex items-start gap-2.5 text-[13px] text-cream/70">
                <span className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-amber-glow/12 text-amber-glow">
                  <Check size={10} strokeWidth={3} aria-hidden="true" />
                </span>
                {highlight}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-amber-warm/15 bg-cream/[0.035] px-2.5 py-1 text-[11px] font-medium text-cream/65"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-auto flex flex-col gap-2.5 pt-6 sm:flex-row">
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-card-primary flex-1"
            >
              <ExternalLink size={15} aria-hidden="true" />
              Live Demo
              <span className="sr-only"> {project.title} (membuka tab baru)</span>
            </a>
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-card-secondary flex-1"
            >
              <Code2 size={15} aria-hidden="true" />
              Source Code
              <span className="sr-only"> {project.title} (membuka tab baru)</span>
            </a>
          </div>
        </div>
      </article>
    </motion.div>
  )
}

export function Projects() {
  return (
    <section id="projects" className="relative scroll-mt-24 py-20 sm:py-24 lg:py-28">
      {/* Glow hangat di belakang grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -z-10 h-[34rem] w-[min(62rem,90vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(235,164,78,0.1),transparent_68%)] blur-2xl"
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            floor="Lantai 03"
            eyebrow="Projects"
            title={
              <>
                Karya yang dibangun{' '}
                <span className="text-amber-glow">lapis demi lapis.</span>
              </>
            }
            description="Empat proyek pilihan yang menunjukkan cara saya menggabungkan desain, performa, dan detail interaksi."
          />

          <Reveal delay={0.12} className="shrink-0 lg:pb-1">
            <div className="flex items-center gap-4">
              <span className="text-gradient-amber font-display text-4xl font-semibold sm:text-5xl">
                04
              </span>
              <span className="max-w-[10rem] text-xs leading-relaxed text-cream/45">
                proyek pilihan yang paling mewakili cara saya bekerja.
              </span>
            </div>
          </Reveal>
        </div>

        <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-2 lg:gap-7">
          {projects.map((project, index) => (
            <Reveal key={project.id} delay={(index % 2) * 0.1} className="h-full">
              <ProjectCard project={project} index={index} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <p className="mt-8 text-center text-xs leading-relaxed text-pretty text-cream/45">
            Panel shoji bergeser saat kartu di-hover atau difokus — semua pratinjau di atas
            digambar langsung dengan SVG orisinal.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
