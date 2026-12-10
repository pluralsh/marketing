'use client'

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { useEffect, useRef } from 'react'

import { ArrowLink } from '@/components/ui/Button'

/*
 * Reduction bars and count-up stats from the large-bank case study
 * (/customers/large-enterprise-financial-services). Plays once on scroll.
 */

// One encoding, read directly: bar length = the stat it's labeled with.
const reductions = [
  { value: 95, label: 'of routine Kubernetes work automated' },
  { value: 88, label: 'less management overhead' },
  { value: 75, label: 'fewer security incidents' },
]

const stats = [
  { value: 2, prefix: '$', suffix: 'M', label: 'saved every year' },
  { value: 30, prefix: '~', suffix: 'x', label: 'ROI over three years' },
]

function CountUp({
  to,
  prefix,
  suffix,
  run,
}: {
  to: number
  prefix: string
  suffix: string
  run: boolean
}) {
  const value = useMotionValue(0)
  const text = useTransform(value, (v) => `${prefix}${Math.round(v)}${suffix}`)

  useEffect(() => {
    if (!run) return
    const controls = animate(value, to, { duration: 1.4, ease: 'easeOut' })
    return () => controls.stop()
  }, [run, to, value])

  return <motion.span>{text}</motion.span>
}

export function ResultsInfographic() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const reduced = useReducedMotion()
  const run = inView || !!reduced

  return (
    <div
      ref={ref}
      className="grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.4fr]"
    >
      <div className="flex flex-col gap-6">
        <h2 className="text-heading-md m-0 text-balance">
          Trusted by one of the largest US banks
        </h2>
        <p className="text-body m-0 text-lg text-balance">
          Hundreds of clusters under PCI and SOC 2, and a platform team that got
          its time back.
        </p>
        <div className="flex gap-10">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col gap-1"
            >
              <span className="text-accent-ink font-serif text-[clamp(40px,5vw,56px)] leading-none">
                {reduced ? (
                  `${stat.prefix}${stat.value}${stat.suffix}`
                ) : (
                  <CountUp
                    to={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    run={run}
                  />
                )}
              </span>
              <span className="text-body text-[15px]">{stat.label}</span>
            </div>
          ))}
        </div>
        <ArrowLink href="/customers/large-enterprise-financial-services">
          Read the case study
        </ArrowLink>
      </div>

      <div className="flex flex-col justify-center gap-6">
        <p className="text-label m-0">Reduction after moving to Plural</p>
        {reductions.map((row, i) => (
          <div
            key={row.label}
            className="flex flex-col gap-2"
          >
            {/* Number and words first, so the bar only confirms the size. */}
            <p className="m-0 flex items-baseline gap-2.5">
              <span className="text-accent-ink font-serif text-[32px] leading-none">
                {row.value}%
              </span>
              <span className="text-ink">{row.label}</span>
            </p>
            {/* Track is the whole (100%); the bar is the stat. */}
            <div className="bg-line-strong/40 relative h-2.5 overflow-hidden rounded-xs">
              <motion.div
                initial={false}
                animate={{ width: run ? `${row.value}%` : '0%' }}
                transition={{
                  delay: reduced ? 0 : 0.2 + i * 0.15,
                  duration: reduced ? 0 : 1,
                  ease: [0.4, 0, 0.2, 1],
                }}
                className="bg-accent absolute inset-y-0 left-0 rounded-xs"
              />
            </div>
          </div>
        ))}
        <p className="text-muted m-0 text-sm">
          Environment setup went from weeks to hours.
        </p>
      </div>
    </div>
  )
}
