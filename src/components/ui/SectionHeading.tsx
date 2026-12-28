import type { ReactNode } from 'react'
import lanternUrl from '../../assets/lantern.svg'
import { Reveal } from './Reveal'

interface SectionHeadingProps {
  floor: string
  eyebrow: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  floor,
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const centered = align === 'center'

  return (
    <Reveal className={`${centered ? 'mx-auto text-center' : ''} ${className}`}>
      <div className={`flex flex-wrap items-center gap-3 ${centered ? 'justify-center' : ''}`}>
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-warm/25 bg-amber-glow/[0.07] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-glow">
          <img src={lanternUrl} alt="" aria-hidden="true" className="h-4 w-4" />
          {floor}
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-cream/50">
          {eyebrow}
        </span>
      </div>

      <h2
        className={`mt-5 font-display text-[1.75rem] leading-[1.16] font-semibold tracking-[-0.01em] text-balance text-cream sm:text-4xl lg:text-[2.85rem] ${
          centered ? 'mx-auto max-w-3xl' : 'max-w-3xl'
        }`}
      >
        {title}
      </h2>

      {description ? (
        <p
          className={`mt-4 text-[15px] leading-relaxed text-pretty text-cream-dim sm:text-base ${
            centered ? 'mx-auto max-w-2xl' : 'max-w-2xl'
          }`}
        >
          {description}
        </p>
      ) : null}
    </Reveal>
  )
}
