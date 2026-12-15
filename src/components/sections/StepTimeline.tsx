'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useRef } from 'react'

export type TimelineStep = {
  title: string
  body: string
  /** Visual under the copy, lined up across steps. */
  panel?: React.ReactNode
}

/** Seconds between one step appearing and the next. */
const STAGGER = 0.45

/**
 * Numbered steps on one connecting line: left to right from md up, a
 * vertical timeline on small screens. On first scroll into view the steps
 * appear in order and the line draws from each step to the next.
 */
export function StepTimeline({ steps }: { steps: TimelineStep[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.25 })
  const reduced = useReducedMotion()
  const shown = inView || !!reduced

  return (
    <ol
      ref={ref}
      className="px-gutter m-0 grid list-none grid-cols-1 gap-0 p-0 pb-[clamp(48px,6vw,80px)] md:grid-cols-3"
    >
      {steps.map((step, i) => {
        const last = i === steps.length - 1
        const delay = reduced ? 0 : i * STAGGER
        const rail = {
          initial: false as const,
          transition: {
            delay: delay + 0.25,
            duration: 0.5,
            ease: 'easeOut' as const,
          },
        }
        return (
          <motion.li
            key={step.title}
            initial={reduced ? false : { opacity: 0, x: -16 }}
            animate={shown ? { opacity: 1, x: 0 } : undefined}
            transition={{ delay, duration: 0.45, ease: 'easeOut' }}
            className="relative flex min-w-0 gap-5 pb-10 md:flex-col md:items-center md:gap-6 md:px-5 md:pb-0 md:text-center"
          >
            {!last && (
              <>
                <motion.span
                  aria-hidden="true"
                  {...rail}
                  animate={{ scaleY: shown ? 1 : 0 }}
                  className="bg-accent/40 absolute top-11 bottom-0 left-[21px] w-px origin-top md:hidden"
                />
                <motion.span
                  aria-hidden="true"
                  {...rail}
                  animate={{ scaleX: shown ? 1 : 0 }}
                  className="bg-accent/40 absolute top-[21px] left-[calc(50%+22px)] hidden h-px w-[calc(100%-44px)] origin-left md:block"
                />
              </>
            )}
            <span className="border-accent bg-surface text-accent-ink relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border font-mono text-sm">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="flex w-full min-w-0 flex-1 flex-col gap-3 md:items-center">
              <h3 className="m-0 text-[20px] font-medium">{step.title}</h3>
              <p className="text-body m-0 max-w-[36ch] text-[15px]">
                {step.body}
              </p>
              {step.panel && (
                // mt-auto lines the panels up whatever the copy length.
                <div className="mt-3 w-full text-left md:mt-auto md:pt-5">
                  {step.panel}
                </div>
              )}
            </div>
          </motion.li>
        )
      })}
    </ol>
  )
}
