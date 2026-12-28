import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ArrowDown, Mail, MapPin } from 'lucide-react'
import { useRef } from 'react'
import { profile, socials } from '../../data/portfolio'
import { EASE_SHOJI } from '../../utils/motion'
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons'

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.085, delayChildren: 0.08 },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.85, ease: EASE_SHOJI },
  },
}

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 48])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 sm:pt-28 lg:pt-0"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-start px-5 pt-10 pb-16 sm:px-8 sm:pt-14 lg:justify-center lg:px-8 lg:pt-28 lg:pb-24">
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? false : 'hidden'}
          animate="show"
          style={reduceMotion ? undefined : { y: textScrollY }}
          className="relative max-w-2xl"
        >
          <motion.div
            variants={itemVariants}
            className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-amber-warm/20 bg-[#140e16]/60 py-1.5 pr-4 pl-2 backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft/10 px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] text-mint-soft uppercase">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint-soft/60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-mint-soft" />
              </span>
              Tersedia
            </span>
            <span className="text-[11px] font-medium tracking-wide text-cream/70 sm:text-xs">
              {profile.availability}
            </span>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-7 flex items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-cream/50 uppercase sm:text-[11px]"
          >
            <span className="h-px w-8 bg-amber-glow/60" />
            Portofolio · Frontend Developer
          </motion.p>

          <motion.h1
            variants={itemVariants}
            className="mt-4 font-display text-[clamp(3.1rem,11.5vw,4.2rem)] leading-[0.98] font-semibold tracking-[-0.025em] text-cream sm:text-7xl lg:text-[5rem] xl:text-[5.35rem]"
          >
            <span className="block">Muhamad</span>
            <span className="text-gradient-amber block pb-1">Maulana</span>
          </motion.h1>

          <motion.div variants={itemVariants} className="mt-6 flex items-center gap-3">
            <span className="h-px w-10 bg-amber-glow/70" />
            <span className="text-sm font-semibold tracking-[0.24em] text-amber-glow uppercase sm:text-[15px]">
              {profile.role}
            </span>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream-dim drop-shadow-[0_2px_10px_rgba(4,2,8,0.9)] sm:text-[17px]"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a href="#projects" className="btn-primary group">
              Lihat Proyek
              <ArrowDown
                size={16}
                aria-hidden="true"
                className="transition-transform duration-500 ease-shoji group-hover:translate-y-0.5"
              />
            </a>
            <a href="#contact" className="btn-secondary group">
              Hubungi Saya
              <Mail
                size={16}
                aria-hidden="true"
                className="text-amber-glow transition-transform duration-500 ease-shoji group-hover:-translate-y-0.5 group-hover:rotate-6"
              />
            </a>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-4"
          >
            <div className="flex items-center gap-2">
              {socials.map((social) => {
                const Icon =
                  social.icon === 'github'
                    ? GithubIcon
                    : social.icon === 'linkedin'
                      ? LinkedinIcon
                      : Mail
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.icon === 'mail' ? undefined : '_blank'}
                    rel={social.icon === 'mail' ? undefined : 'noopener noreferrer'}
                    aria-label={`${social.label}: ${social.handle}`}
                    className="social-button"
                  >
                    <Icon size={17} aria-hidden="true" />
                  </a>
                )
              })}
            </div>
            <span aria-hidden="true" className="hidden h-4 w-px bg-cream/12 sm:block" />
            <span className="inline-flex items-center gap-2 text-xs text-cream/70 drop-shadow-[0_1px_8px_rgba(4,2,8,0.95)]">
              <MapPin size={14} aria-hidden="true" className="text-amber-glow/80" />
              {profile.location}
            </span>
          </motion.div>
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Gulir ke bagian About"
        className="group absolute inset-x-0 bottom-5 z-10 mx-auto hidden w-fit flex-col items-center gap-2 text-[9px] font-semibold tracking-[0.32em] text-cream/45 uppercase transition-colors duration-300 hover:text-amber-glow lg:flex"
      >
        <span>Gulir</span>
        <span className="relative h-9 w-px overflow-hidden bg-cream/15">
          <span className="scroll-line absolute inset-x-0 top-0 h-full bg-amber-glow" />
        </span>
      </a>
    </section>
  )
}
