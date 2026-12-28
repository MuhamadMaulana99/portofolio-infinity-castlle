import { useEffect, useState } from 'react'

/**
 * Mengembalikan ID section yang sedang berada di pita tengah viewport.
 * Dipakai untuk highlight link di navbar.
 */
export function useActiveSection(ids: string[]): string {
  const [active, setActive] = useState('')
  const key = ids.join('|')

  useEffect(() => {
    const sections = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)

    if (sections.length === 0) return

    const ratios = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0)
        }

        let bestId = ''
        let bestRatio = 0
        ratios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio
            bestId = id
          }
        })

        if (bestRatio > 0) setActive(bestId)
      },
      {
        rootMargin: '-30% 0px -50% 0px',
        threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.75, 1],
      },
    )

    sections.forEach((section) => observer.observe(section))

    const handleScroll = () => {
      if (window.scrollY < 120) setActive('')
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', handleScroll)
    }
  }, [key])

  return active
}
