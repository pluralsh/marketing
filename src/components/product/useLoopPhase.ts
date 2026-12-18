'use client'

import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

/**
 * Drives a looping product snippet: counts 0..phases while the element is on
 * screen (stepMs apart), holds the finished state for holdMs, then restarts.
 * With reduced motion it stays on the finished state.
 *
 * `takeOver(phase)` is for a visitor's own input: it jumps to that phase,
 * plays on to the end and stays there instead of looping back.
 */
export function useLoopPhase<T extends HTMLElement = HTMLDivElement>(
  phases: number,
  { stepMs = 850, holdMs = 2600 }: { stepMs?: number; holdMs?: number } = {}
) {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState(0)
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (reduced || !inView) return
    const done = phase >= phases
    if (done && held) return
    const timer = setTimeout(
      () => setPhase(done ? 0 : phase + 1),
      done ? holdMs : stepMs
    )
    return () => clearTimeout(timer)
  }, [phase, phases, inView, reduced, stepMs, holdMs, held])

  const takeOver = (to: number) => {
    setHeld(true)
    setPhase(to)
  }

  return { ref, phase: reduced ? phases : phase, takeOver }
}
