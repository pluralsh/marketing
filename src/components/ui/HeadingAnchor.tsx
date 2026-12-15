'use client'

import { useEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'

import { Icon } from './Icon'

const linkPath =
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'
const checkPath = 'M20 6 9 17l-5-5'

/**
 * Link icon shown beside a heading on hover or keyboard focus. Clicking it
 * copies the section's URL and puts the hash in the address bar. Place it
 * inside an element with the `group` class.
 */
export function HeadingAnchor({
  id,
  label,
  className,
}: {
  /** The id of the element the link points to. */
  id: string
  /** What the link points to, read by screen readers. */
  label: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function onClick(event: React.MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (new tab, copy link address) behave as normal links.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()

    const url = new URL(window.location.href)

    url.hash = id
    window.history.replaceState(null, '', url)
    try {
      await navigator.clipboard.writeText(url.toString())
    } catch {
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <a
      href={`#${id}`}
      onClick={onClick}
      aria-label={`Copy link to ${label}`}
      className={cn(
        // `!` so prose link styles (accent color, underline) don't win.
        'text-muted! hover:text-ink! ml-[0.3em] inline-flex align-middle no-underline! opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100',
        copied && 'text-accent-ink! opacity-100',
        className
      )}
    >
      <Icon
        path={copied ? checkPath : linkPath}
        size={22}
      />
      <span
        className="sr-only"
        aria-live="polite"
      >
        {copied ? 'Link copied' : ''}
      </span>
    </a>
  )
}
