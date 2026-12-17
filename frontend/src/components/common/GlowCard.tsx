import type { MouseEvent, ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  as?: 'div' | 'article' | 'li'
}

/** A glass card with a soft spotlight that follows the mouse (styles in index.css). */
export default function GlowCard({ children, className = '', as: Tag = 'div' }: Props) {
  function track(e: MouseEvent<HTMLElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`)
    e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`)
  }

  return (
    <Tag
      onMouseMove={track}
      className={`glass spotlight print-avoid-break rounded-3xl transition-colors duration-300 hover:border-white/15 ${className}`}
    >
      {children}
    </Tag>
  )
}
