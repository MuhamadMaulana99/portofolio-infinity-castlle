import { ArrowUp, Mail } from 'lucide-react'
import { navLinks, profile, socials } from '../../data/portfolio'
import { GithubIcon, LinkedinIcon } from '../ui/BrandIcons'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="relative border-t border-amber-warm/10 bg-[#07050a]/80">
      <div className="mx-auto max-w-7xl px-5 pt-12 pb-24 sm:px-8 sm:pt-14 lg:pb-10">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div className="max-w-sm">
            <a href="#top" className="inline-flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-amber-warm/30 bg-gradient-to-br from-[#2c1a1b] to-[#120c12] font-display text-sm font-bold text-amber-glow">
                {profile.initials}
              </span>
              <span>
                <span className="block font-display text-base font-semibold text-cream">
                  {profile.name}
                </span>
                <span className="mt-0.5 block text-[10px] tracking-[0.24em] text-cream/40 uppercase">
                  {profile.role}
                </span>
              </span>
            </a>
            <p className="mt-5 text-sm leading-relaxed text-cream/60">
              Membangun antarmuka yang cepat, aksesibel, dan terasa hidup — satu lantai setiap
              kali.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-cream/50">
              <span className="size-1.5 rounded-full bg-mint-soft" />
              {profile.availability}
            </p>
          </div>

          <nav aria-label="Navigasi footer">
            <p className="text-[10px] font-bold tracking-[0.26em] text-cream/35 uppercase">
              Navigasi
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 md:grid-cols-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-cream/60 transition-colors duration-300 hover:text-amber-glow"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="text-[10px] font-bold tracking-[0.26em] text-cream/35 uppercase">
              Terhubung
            </p>
            <ul className="mt-4 space-y-2.5">
              {socials.map((social) => {
                const Icon =
                  social.icon === 'github'
                    ? GithubIcon
                    : social.icon === 'linkedin'
                      ? LinkedinIcon
                      : Mail
                const isMail = social.icon === 'mail'
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target={isMail ? undefined : '_blank'}
                      rel={isMail ? undefined : 'noopener noreferrer'}
                      className="inline-flex items-center gap-2.5 text-sm text-cream/60 transition-colors duration-300 hover:text-amber-glow"
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{social.label}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-amber-warm/10 pt-6 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between lg:pr-[21.5rem] lg:pl-36">
          <p>
            © {CURRENT_YEAR} {profile.name}. Dibuat dengan React, Tailwind CSS &amp; Framer Motion.
          </p>
          <a
            href="#top"
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-amber-warm/15 px-3.5 py-2 text-[11px] font-medium text-cream/55 transition-colors duration-300 hover:border-amber-glow/40 hover:text-amber-glow"
          >
            <ArrowUp
              size={13}
              aria-hidden="true"
              className="transition-transform duration-500 ease-shoji group-hover:-translate-y-0.5"
            />
            Kembali ke atas
          </a>
        </div>
      </div>
    </footer>
  )
}
