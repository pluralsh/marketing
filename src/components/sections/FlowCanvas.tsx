'use client'

import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'

import {
  ApprovePanel,
  ConfigurePanel,
  InvestigatePanel,
} from '@/components/product/AgentFlowPanels'
import { Chip, shotThemes } from '@/components/product/shotKit'
import { cn } from '@/utils/cn'

/*
 * DRAFT, not used on any page. A full-width "How it works" trial for the
 * agents page, parked for a future section. Kept as a starting point for a
 * full-bleed, Hex-style flow canvas.
 *
 * "How it works" as one full-width canvas on the shot dark stage's dot grid.
 * One leading line rises from the window's bottom-left, through the three
 * step cards (which step up left to right), past a deploy node and off the
 * top-right corner. The alert that starts the agent rises into step two.
 * Curves are measured from the cards, so they follow any layout change.
 * Below xl the cards stack, with no curves.
 */

type Step = {
  key: string
  title: string
  body: string
  output: string
  Panel: typeof ConfigurePanel
}

const steps: Step[] = [
  {
    key: 'configure',
    title: 'Configure your agent',
    body: 'Use Plural’s built-in agents or build your own in Workbenches with your tools, runbooks, skills and access.',
    output: 'incident-responder',
    Panel: ConfigurePanel,
  },
  {
    key: 'investigate',
    title: 'Agent gets to work',
    body: 'Start it yourself or trigger it from an alert, ticket or schedule. It investigates with full context and logs every step.',
    output: 'PR #232',
    Panel: InvestigatePanel,
  },
  {
    key: 'approve',
    title: 'You approve the PR',
    body: 'Every change arrives as a PR that explains what changed and why. You review and approve.',
    output: 'merged and logged',
    Panel: ApprovePanel,
  },
]

// Desktop placement: the cards step up left to right along the line.
const placement = [
  'xl:left-0 xl:top-[230px]',
  'xl:left-[34%] xl:top-[115px]',
  'xl:left-[68%] xl:top-0',
]

type Box = { x: number; y: number; w: number; h: number }
type Layout = {
  w: number
  h: number
  cards: Box[]
  alert: Box
}

function useLayout(
  container: React.RefObject<HTMLDivElement | null>,
  cards: React.RefObject<(HTMLDivElement | null)[]>,
  alert: React.RefObject<HTMLDivElement | null>
) {
  const [layout, setLayout] = useState<Layout | null>(null)

  useLayoutEffect(() => {
    const root = container.current
    if (!root) return
    const measure = () => {
      const origin = root.getBoundingClientRect()
      const box = (el: Element | null | undefined): Box => {
        const r = el?.getBoundingClientRect()
        return r
          ? {
              x: r.left - origin.left,
              y: r.top - origin.top,
              w: r.width,
              h: r.height,
            }
          : { x: 0, y: 0, w: 0, h: 0 }
      }
      setLayout({
        w: origin.width,
        h: origin.height,
        cards: (cards.current ?? []).map(box),
        alert: box(alert.current),
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    cards.current?.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [container, cards, alert])

  return layout
}

type Point = { x: number; y: number }

/** A horizontal-in, horizontal-out S curve between two points. */
function sCurve(a: Point, b: Point) {
  const mid = (a.x + b.x) / 2
  return `M${a.x} ${a.y} C ${mid} ${a.y}, ${mid} ${b.y}, ${b.x} ${b.y}`
}

/** A point on a cubic Bézier at t. */
function bezier(p: Point[], t: number): Point {
  const u = 1 - t
  const k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
  return {
    x: p.reduce((sum, q, i) => sum + q.x * k[i], 0),
    y: p.reduce((sum, q, i) => sum + q.y * k[i], 0),
  }
}

/**
 * The leading line in segments, plus the alert branch. Every segment rises
 * to the right, so the eye travels from bottom-left to top-right.
 */
function paths({ w, h, cards, alert }: Layout) {
  const [one, two, three] = cards
  if (!one || !two || !three) return null
  const at = (b: Box) => b.y + 44 // a little below each card's header
  const left = (b: Box) => ({ x: b.x, y: at(b) })
  const right = (b: Box) => ({ x: b.x + b.w, y: at(b) })

  // In from the window's bottom-left corner, rising into card one's base.
  const start = { x: 0, y: h - 30 }
  const base = { x: one.x + one.w * 0.62, y: one.y + one.h + 4 }
  const enter = `M${start.x} ${start.y} C ${base.x * 0.6} ${start.y}, ${base.x} ${start.y - 20}, ${base.x} ${base.y}`
  // Out of card three, up and off the window's top-right corner, passing
  // the deploy node on the way.
  const a = right(three)
  const ship = [
    a,
    { x: a.x + 70, y: a.y },
    { x: w - 60, y: a.y - 170 },
    { x: w + 4, y: a.y - 220 },
  ]
  const deployAt = bezier(ship, 0.4)
  // The alert comes in from the lower left and rises into card two.
  const al = { x: alert.x + alert.w, y: alert.y + alert.h / 2 }
  const into = { x: two.x + two.w * 0.5, y: two.y + two.h + 4 }
  const trigger = `M${al.x} ${al.y} C ${into.x - 40} ${al.y}, ${into.x} ${al.y - 20}, ${into.x} ${into.y}`

  return {
    lines: [
      { d: enter, arrow: true },
      { d: sCurve(right(one), left(two)), arrow: true },
      { d: sCurve(right(two), left(three)), arrow: true },
      {
        d: `M${ship[0].x} ${ship[0].y} C ${ship[1].x} ${ship[1].y}, ${ship[2].x} ${ship[2].y}, ${ship[3].x} ${ship[3].y}`,
        arrow: false,
      },
      { d: trigger, arrow: true },
    ],
    deployAt,
  }
}

export function FlowCanvas() {
  const container = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const alert = useRef<HTMLDivElement>(null)
  const layout = useLayout(container, cards, alert)
  const drawn = layout && paths(layout)
  const reduced = useReducedMotion()

  return (
    // Full window width, on the product-shot dark stage and its dot grid.
    <div
      style={shotThemes.dark as React.CSSProperties}
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-(--s-stage) bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:20px_20px] text-(--s-text)"
    >
      <div
        ref={container}
        className="relative"
      >
        {/* The line and its branch, desktop only. */}
        {layout && drawn && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 hidden size-full xl:block"
            viewBox={`0 0 ${layout.w} ${layout.h}`}
          >
            <defs>
              <marker
                id="flow-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path
                  d="M1 1L9 5L1 9"
                  fill="none"
                  stroke="var(--s-action)"
                  strokeWidth="1.4"
                />
              </marker>
            </defs>
            {drawn.lines.map((p, i) => (
              <g key={i}>
                <path
                  d={p.d}
                  fill="none"
                  stroke="var(--s-action-line)"
                  strokeWidth={1.25}
                  markerEnd={p.arrow ? 'url(#flow-arrow)' : undefined}
                />
                {!reduced && (
                  <circle
                    r={2.5}
                    fill="var(--s-action)"
                  >
                    <animateMotion
                      dur={`${6 + i * 0.6}s`}
                      begin={`${i * 1.2}s`}
                      repeatCount="indefinite"
                      path={p.d}
                    />
                  </circle>
                )}
              </g>
            ))}
            {/* The outcome sits on the line as it leaves: the change deployed. */}
            <rect
              x={drawn.deployAt.x - 9}
              y={drawn.deployAt.y - 9}
              width={18}
              height={18}
              rx={4}
              fill="var(--s-stage)"
              stroke="var(--s-success-line)"
            />
            <rect
              x={drawn.deployAt.x - 9}
              y={drawn.deployAt.y - 9}
              width={18}
              height={18}
              rx={4}
              fill="var(--s-success-bg)"
            />
            <text
              x={drawn.deployAt.x}
              y={drawn.deployAt.y - 34}
              textAnchor="middle"
              fontSize={12}
              fill="var(--s-muted)"
              className="font-console"
            >
              <tspan>Deployed to</tspan>
              <tspan
                x={drawn.deployAt.x}
                dy={15}
              >
                demo-prod
              </tspan>
            </text>
          </svg>
        )}

        <div className="px-gutter pt-section pb-section relative mx-auto max-w-[1280px]">
          <div className="mb-12 flex max-w-[640px] flex-col gap-3.5">
            <p className="text-eyebrow m-0 text-(--s-muted)">How it works</p>
            <h2 className="text-heading-xl m-0 text-balance text-(--s-text)">
              From trigger to approved PR
            </h2>
          </div>

          <div className="relative flex flex-col gap-14 xl:h-[680px] xl:gap-0">
            {/* The trigger: an alert, lower left of step two, desktop only. */}
            <div className="absolute top-[640px] left-[29%] hidden items-center gap-2.5 xl:flex">
              <span className="font-console text-[12px] text-(--s-muted)">
                PagerDuty alert
              </span>
              <div
                ref={alert}
                className="size-5 rounded-[4px] border border-(--s-danger-line) bg-(--s-danger-bg)"
              />
            </div>

            {steps.map((step, i) => (
              <div
                key={step.key}
                className={cn(
                  'relative flex w-full max-w-[560px] flex-col gap-3 xl:absolute xl:w-[26%]',
                  placement[i]
                )}
              >
                <div className="flex flex-col gap-1.5">
                  <span className="font-console text-[13px] text-(--s-muted)">
                    {String(i + 1).padStart(2, '0')} · {step.title}
                  </span>
                  <p className="m-0 text-[15px] leading-snug text-(--s-light)">
                    {step.body}
                  </p>
                </div>
                <div
                  ref={(el) => {
                    cards.current[i] = el
                  }}
                  className="rounded-[12px] shadow-(--s-glow)"
                >
                  <step.Panel
                    theme="dark"
                    bare
                  />
                </div>
                <span className="font-console flex items-center gap-2 text-[13px] text-(--s-faint)">
                  <span aria-hidden="true">↳</span>
                  <Chip tone="success">{step.output}</Chip>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
