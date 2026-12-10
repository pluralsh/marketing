'use client'

import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/**
 * Drives a looping product snippet: counts 0..phases while the element is on
 * screen (stepMs apart), holds the finished state for holdMs, then restarts.
 * With reduced motion it stays on the finished state.
 */
export function useLoopPhase<T extends HTMLElement = HTMLDivElement>(
  phases: number,
  { stepMs = 850, holdMs = 2600 }: { stepMs?: number; holdMs?: number } = {}
) {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (reduced || !inView) return
    const done = phase >= phases
    const timer = setTimeout(
      () => setPhase(done ? 0 : phase + 1),
      done ? holdMs : stepMs
    )
    return () => clearTimeout(timer)
  }, [phase, phases, inView, reduced, stepMs, holdMs])

  return { ref, phase: reduced ? phases : phase, setPhase }
}
