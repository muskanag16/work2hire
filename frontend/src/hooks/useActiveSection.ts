import { useEffect, useState } from 'react'

/** Returns the id of the section currently in the middle of the screen. */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(null)
  const idsKey = ids.join(',')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      // Only the band around the middle of the viewport counts.
      { rootMargin: '-45% 0px -50% 0px' },
    )
    for (const id of idsKey.split(',')) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [idsKey])

  return active
}
