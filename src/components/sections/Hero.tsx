import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import type { Variants } from 'framer-motion'
import { ArrowDown, Gauge, Mail, MapPin, Sparkles } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { profile, socials } from '../../data/portfolio'
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons'
import { CastleScene } from '../ui/CastleScene'
import { EASE_SHOJI } from '../../utils/motion'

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
  const artScrollY = useTransform(scrollYProgress, [0, 1], [0, 90])
  const textScrollY = useTransform(scrollYProgress, [0, 1], [0, 36])

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 70, damping: 20, mass: 0.6 })
  const smoothY = useSpring(pointerY, { stiffness: 70, damping: 20, mass: 0.6 })
  const artX = useTransform(smoothX, [-1, 1], [-10, 10])
  const artY = useTransform(smoothY, [-1, 1], [-8, 8])
  const artRotateX = useTransform(smoothY, [-1, 1], [2.2, -2.2])
  const artRotateY = useTransform(smoothX, [-1, 1], [-2.6, 2.6])

  useEffect(() => {
    if (reduceMotion) return
    const section = sectionRef.current
    if (!section || !window.matchMedia('(pointer: fine)').matches) return

    const handlePointerMove = (event: PointerEvent) => {
      const rect = section.getBoundingClientRect()
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pointerX.set(Math.max(-1, Math.min(1, nx)))
      pointerY.set(Math.max(-1, Math.min(1, ny)))
    }
    const handlePointerLeave = () => {
      pointerX.set(0)
      pointerY.set(0)
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true })
    section.addEventListener('pointerleave', handlePointerLeave)
    return () => {
      section.removeEventListener('pointermove', handlePointerMove)
      section.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [pointerX, pointerY, reduceMotion])

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24 sm:pt-28 lg:pt-0"
    >
      {/* Glow lokal hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-16 -right-36 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.2),transparent_66%)] blur-2xl" />
        <div className="absolute top-1/3 -left-32 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(166,61,64,0.15),transparent_66%)] blur-2xl" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-void via-void/60 to-transparent" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-5 pt-4 pb-12 sm:px-8 sm:pt-8 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-6 lg:px-8 lg:pt-28 lg:pb-20">
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? false : 'hidden'}
          animate="show"
          style={reduceMotion ? undefined : { y: textScrollY }}
          className="relative z-10 max-w-2xl"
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
            <span className="text-[11px] font-medium tracking-wide text-cream/65 sm:text-xs">
              {profile.availability}
            </span>
          </motion.div>

          <motion.p
            variants={itemVariants}
            className="mt-7 flex items-center gap-3 text-[10px] font-semibold tracking-[0.3em] text-cream/40 uppercase sm:text-[11px]"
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
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-cream-dim sm:text-[17px]"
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
            <span className="inline-flex items-center gap-2 text-xs text-cream/60">
              <MapPin size={14} aria-hidden="true" className="text-amber-glow/80" />
              {profile.location}
            </span>
          </motion.div>
        </motion.div>

        {/* Ilustrasi istana + paralaks */}
        <motion.div
          style={reduceMotion ? undefined : { y: artScrollY }}
          className="relative mx-auto mt-10 w-full max-w-[330px] sm:max-w-[400px] lg:mt-0 lg:max-w-[500px] xl:max-w-[520px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[8%] left-1/2 -z-10 h-[72%] w-[88%] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(235,164,78,0.24),rgba(166,61,64,0.08)_46%,transparent_70%)] blur-2xl"
          />

          <motion.div
            style={
              reduceMotion
                ? undefined
                : {
                    x: artX,
                    y: artY,
                    rotateX: artRotateX,
                    rotateY: artRotateY,
                    transformPerspective: 1200,
                  }
            }
            className="relative [transform-style:preserve-3d]"
          >
            <CastleScene className="castle-fade h-auto w-full drop-shadow-[0_30px_50px_rgba(0,0,0,0.45)]" />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[13%] right-[1%] hidden flex-col items-center gap-3 sm:flex"
            >
              <span className="h-10 w-px bg-gradient-to-b from-transparent to-amber-glow/50" />
              <span className="font-serif text-[13px] tracking-[0.32em] text-amber-glow/70 [writing-mode:vertical-rl]">
                無限城
              </span>
              <span className="h-16 w-px bg-gradient-to-b from-amber-glow/40 to-transparent" />
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="glass-chip absolute top-[13%] left-0 hidden items-center gap-2.5 rounded-2xl px-3.5 py-2.5 sm:flex lg:-left-4"
            >
              <Sparkles size={15} aria-hidden="true" className="text-amber-glow" />
              <div>
                <p className="text-[9px] font-bold tracking-[0.2em] text-cream/45 uppercase">
                  Arsitektur
                </p>
                <p className="text-xs font-semibold text-cream">Detail di tiap lantai</p>
              </div>
            </motion.div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
              className="glass-chip absolute bottom-[8%] left-0 hidden items-center gap-3 rounded-2xl px-3.5 py-3 sm:flex lg:-left-6"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-amber-glow/12 text-amber-glow">
                <Gauge size={17} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[9px] font-bold tracking-[0.2em] text-cream/45 uppercase">
                  Fokus saat ini
                </p>
                <p className="text-xs font-semibold text-cream">Performance &amp; Motion</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      <a
        href="#about"
        aria-label="Gulir ke bagian About"
        className="group absolute inset-x-0 bottom-5 mx-auto hidden w-fit flex-col items-center gap-2 text-[9px] font-semibold tracking-[0.32em] text-cream/40 uppercase transition-colors duration-300 hover:text-amber-glow lg:flex"
      >
        <span>Gulir</span>
        <span className="relative h-9 w-px overflow-hidden bg-cream/15">
          <span className="scroll-line absolute inset-x-0 top-0 h-full bg-amber-glow" />
        </span>
      </a>
    </section>
  )
}
