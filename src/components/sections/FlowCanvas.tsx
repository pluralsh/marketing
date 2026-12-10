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
 * "How it works" as one full-width canvas: the three step cards float on a
 * dark field at staggered positions, joined by long curves that enter and
 * leave past the section's edges. An alert feeds in at the top right; the
 * merged change ships to a deploy node at the bottom right.
 * Curves are measured from the cards, so they follow any layout change.
 * Below xl the cards stack, joined by a plain vertical line.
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

// Desktop placement of each step: left, right, then center-left. Stacked below xl.
const placement = [
  'xl:self-start xl:ml-[8%]',
  'xl:self-end xl:mr-[8%] xl:-mt-[200px]',
  'xl:self-start xl:ml-[12%] xl:mt-16',
]

type Box = { x: number; y: number; w: number; h: number }
type Layout = {
  w: number
  h: number
  cards: Box[]
  tags: Box[]
  alert: Box
  deploy: Box
}

function useLayout(
  container: React.RefObject<HTMLDivElement | null>,
  cards: React.RefObject<(HTMLDivElement | null)[]>,
  tags: React.RefObject<(HTMLSpanElement | null)[]>,
  alert: React.RefObject<HTMLDivElement | null>,
  deploy: React.RefObject<HTMLDivElement | null>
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
        tags: (tags.current ?? []).map(box),
        alert: box(alert.current),
        deploy: box(deploy.current),
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    cards.current?.forEach((el) => el && observer.observe(el))
    return () => observer.disconnect()
  }, [container, cards, tags, alert, deploy])

  return layout
}

/** The curves between cards, as path strings. */
function paths({ cards, tags, alert, deploy }: Layout) {
  const [one, two, three] = cards
  const [, tagTwo, tagThree] = tags
  if (!one || !two || !three || !tagTwo || !tagThree) return []
  const midY = (b: Box) => b.y + Math.min(b.h / 2, 120)

  // In from the left edge to card one.
  const enter = `M0 ${midY(one) + 60} C ${one.x * 0.6} ${midY(one) + 60}, ${one.x * 0.5} ${midY(one)}, ${one.x} ${midY(one)}`
  // Card one's right side to card two's left side.
  const a = { x: one.x + one.w, y: midY(one) }
  const b = { x: two.x, y: midY(two) + 40 }
  const oneToTwo = `M${a.x} ${a.y} C ${a.x + (b.x - a.x) * 0.55} ${a.y}, ${b.x - (b.x - a.x) * 0.55} ${b.y}, ${b.x} ${b.y}`
  // The alert drops down the right margin into card two's right side.
  const al = { x: alert.x + alert.w / 2, y: alert.y + alert.h }
  const twoSide = { x: two.x + two.w, y: two.y + 36 }
  const alertIn = `M${al.x} ${al.y} C ${al.x} ${twoSide.y}, ${twoSide.x + 30} ${twoSide.y}, ${twoSide.x} ${twoSide.y}`
  // Down from under card two and around into card three's right side.
  const c = { x: two.x + two.w / 2, y: tagTwo.y + tagTwo.h + 6 }
  const d = { x: three.x + three.w, y: midY(three) }
  const twoToThree = `M${c.x} ${c.y} C ${c.x} ${d.y}, ${Math.min(d.x + 120, c.x)} ${d.y}, ${d.x} ${d.y}`
  // The merged change ships: card three's output runs right to the deploy
  // node, mirroring the alert that started the flow.
  const e = { x: tagThree.x + tagThree.w + 8, y: tagThree.y + tagThree.h / 2 }
  const f = { x: deploy.x - 4, y: deploy.y + deploy.h / 2 }
  const ship = `M${e.x} ${e.y} C ${(e.x + f.x) / 2} ${e.y}, ${(e.x + f.x) / 2} ${f.y}, ${f.x} ${f.y}`

  return [
    { d: enter, arrow: true },
    { d: oneToTwo, arrow: true },
    { d: alertIn, arrow: true },
    { d: twoToThree, arrow: true },
    { d: ship, arrow: true },
  ]
}

export function FlowCanvas() {
  const container = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const tags = useRef<(HTMLSpanElement | null)[]>([])
  const alert = useRef<HTMLDivElement>(null)
  const deploy = useRef<HTMLDivElement>(null)
  const layout = useLayout(container, cards, tags, alert, deploy)
  const reduced = useReducedMotion()

  return (
    // Full window width, on the product-shot dark stage with its contours.
    <div
      style={shotThemes.dark as React.CSSProperties}
      className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-(--s-stage) text-(--s-text)"
    >
      <div
        ref={container}
        className="relative"
      >
        {layout && (
          <ContourField
            w={layout.w}
            h={layout.h}
          />
        )}
        {/* Curves, desktop only. They run from the window's edges. */}
        {layout && (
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
            {paths(layout).map((p, i) => (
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
                      dur={`${8 + i * 0.8}s`}
                      begin={`${i * 1.4}s`}
                      repeatCount="indefinite"
                      path={p.d}
                    />
                  </circle>
                )}
              </g>
            ))}
          </svg>
        )}

        <div className="px-gutter pt-section pb-section relative mx-auto flex max-w-[1280px] flex-col gap-14 xl:gap-0">
          <div className="mb-12 flex max-w-[760px] flex-col gap-3.5 xl:mb-8">
            <p className="text-eyebrow m-0 text-(--s-muted)">How it works</p>
            <h2 className="text-heading-xl m-0 text-balance text-(--s-text)">
              From trigger to approved PR
            </h2>
          </div>

          {/* The trigger: an alert node at the top right, desktop only. */}
          <div
            ref={alert}
            className="absolute top-[calc(var(--spacing-section,96px)+150px)] right-[3%] hidden flex-col items-center gap-2 xl:flex"
          >
            <span className="font-console text-[12px] text-(--s-muted)">
              PagerDuty alert
            </span>
            <span className="size-5 rounded-[4px] border border-(--s-danger-line) bg-(--s-danger-bg)" />
          </div>

          {/* The outcome: the change deployed, bottom right, desktop only. */}
          <div className="pb-section absolute right-[8%] bottom-0 hidden xl:block">
            <div
              ref={deploy}
              className="flex items-center gap-2.5"
            >
              <span className="size-5 rounded-[4px] border border-(--s-success-line) bg-(--s-success-bg)" />
              <span className="font-console text-[12px] text-(--s-muted)">
                Deployed to demo-prod
              </span>
            </div>
          </div>

          {steps.map((step, i) => (
            <div
              key={step.key}
              className={cn(
                'relative flex w-full max-w-[560px] flex-col gap-3 xl:w-[420px]',
                placement[i]
              )}
            >
              <div className="flex flex-col gap-1.5">
                <span className="font-console text-[13px] text-(--s-muted)">
                  {String(i + 1).padStart(2, '0')} · {step.title}
                </span>
                <p className="m-0 max-w-[400px] text-[15px] leading-snug text-(--s-light)">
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
                <span
                  ref={(el) => {
                    tags.current[i] = el
                  }}
                >
                  <Chip tone="success">{step.output}</Chip>
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * The shot-kit contour lines, drawn at a fixed spacing instead of scaled to
 * fit, so a wide canvas keeps the same line density as a small shot.
 */
function ContourField({ w, h }: { w: number; h: number }) {
  const spacing = 34 // px between lines
  const slope = -0.45 // rising to the right, like the shot contours
  const step = 24
  const lines: string[] = []
  const reach = h - slope * w
  for (let base = -spacing; base < reach + spacing; base += spacing) {
    let d = ''
    for (let x = -step; x <= w + step; x += step) {
      // Two slow waves give the hand-drawn drift of the original contours.
      const y =
        base +
        slope * x +
        28 * Math.sin(x / 260 + base / 180) +
        14 * Math.sin(x / 97 + base / 70)
      d += `${d ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(1)}`
    }
    lines.push(d)
  }
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
      viewBox={`0 0 ${w} ${h}`}
    >
      <g
        fill="none"
        stroke="var(--s-contour)"
        strokeWidth={1}
        strokeLinejoin="round"
      >
        {lines.map((d, i) => (
          <path
            key={i}
            d={d}
          />
        ))}
      </g>
    </svg>
  )
}
