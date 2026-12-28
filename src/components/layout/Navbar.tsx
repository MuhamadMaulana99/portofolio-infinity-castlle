import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Download, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { navLinks, profile, sectionIds } from '../../data/portfolio'
import { useActiveSection } from '../../hooks/useActiveSection'
import { EASE_SHOJI } from '../../utils/motion'

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const active = useActiveSection(sectionIds)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const desktopQuery = window.matchMedia('(min-width: 1024px)')
    const handleBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false)
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    desktopQuery.addEventListener('change', handleBreakpoint)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      desktopQuery.removeEventListener('change', handleBreakpoint)
    }
  }, [menuOpen])

  const headerSurface =
    scrolled || menuOpen
      ? 'border-amber-warm/15 bg-[#09070d]/85 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.95)] backdrop-blur-xl'
      : 'border-transparent bg-[#09070d]/35 backdrop-blur-md'

  return (
    <header className="fixed inset-x-0 top-0 z-[60]">
      <div className={`border-b transition-[background-color,border-color,box-shadow] duration-500 ${headerSurface}`}>
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#top"
            aria-label={`${profile.name} — kembali ke atas`}
            onClick={() => setMenuOpen(false)}
            className="group inline-flex shrink-0 items-center gap-3"
          >
            <span className="relative grid size-10 place-items-center rounded-xl border border-amber-warm/30 bg-gradient-to-br from-[#2c1a1b] to-[#120c12] font-display text-sm font-bold tracking-wide text-amber-glow shadow-[inset_0_1px_0_rgba(255,255,255,0.07),0_8px_24px_-12px_rgba(235,164,78,0.6)] transition-colors duration-500 group-hover:border-amber-glow/60">
              {profile.initials}
              <span className="absolute -bottom-0.5 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-amber-glow/70 blur-[2px]" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-[13px] font-semibold tracking-[0.04em] text-cream sm:text-sm">
                {profile.name}
              </span>
              <span className="mt-0.5 hidden text-[10px] font-medium tracking-[0.24em] text-cream/40 uppercase sm:block">
                {profile.role}
              </span>
            </span>
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1)
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${
                    isActive ? 'text-cream' : 'text-cream-dim hover:text-cream'
                  }`}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 -z-10 rounded-full border border-amber-warm/25 bg-amber-glow/[0.08]"
                      transition={{ duration: 0.45, ease: EASE_SHOJI }}
                    />
                  ) : null}
                  {link.label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={profile.resumeUrl}
              download="resume-muhamad-maulana.pdf"
              className="btn-resume hidden sm:inline-flex"
            >
              <Download size={15} aria-hidden="true" />
              Resume
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="inline-flex size-11 items-center justify-center rounded-full border border-amber-warm/25 bg-[#160f13]/70 text-cream transition-colors duration-300 hover:border-amber-glow/50 hover:text-amber-glow lg:hidden"
            >
              {menuOpen ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Tutup menu navigasi"
              tabIndex={-1}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 top-[72px] -z-10 cursor-default bg-[#060409]/70 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            />

            <motion.div
              id="mobile-menu"
              initial={reduceMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.4, ease: EASE_SHOJI }}
              className="absolute inset-x-4 top-[80px] origin-top rounded-2xl border border-amber-warm/20 bg-[#0d0911]/96 p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] backdrop-blur-xl lg:hidden"
            >
              <nav aria-label="Navigasi mobile" className="flex flex-col">
                {navLinks.map((link, index) => {
                  const isActive = active === link.href.slice(1)
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`flex items-center justify-between rounded-xl px-4 py-3.5 text-[15px] font-medium transition-colors duration-300 ${
                        isActive
                          ? 'bg-amber-glow/[0.08] text-amber-glow'
                          : 'text-cream/80 hover:bg-cream/[0.04] hover:text-cream'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[10px] font-semibold tracking-[0.2em] text-cream/30 tabular-nums">
                          0{index + 1}
                        </span>
                        {link.label}
                      </span>
                      <span
                        className={`size-1.5 rounded-full ${
                          isActive ? 'bg-amber-glow' : 'bg-cream/15'
                        }`}
                      />
                    </a>
                  )
                })}
              </nav>

              <a
                href={profile.resumeUrl}
                download="resume-muhamad-maulana.pdf"
                onClick={() => setMenuOpen(false)}
                className="btn-resume mt-3 w-full"
              >
                <Download size={15} aria-hidden="true" />
                Unduh Resume
              </a>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
