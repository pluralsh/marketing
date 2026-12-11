'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import {
  ClockIcon,
  GitHubLogo,
  LinearLogo,
  LokiLogo,
  PagerDutyLogo,
  PrometheusLogo,
  SlackLogo,
} from '@/components/product/integrationLogos'
import { shotThemes } from '@/components/product/shotKit'

/*
 * Platform stack: three isometric layers (agents, context,
 * guardrails) that spread apart on scroll, with triggers feeding the top layer
 * and your tools feeding the bottom. Everything is drawn flat in a -1..1 square
 * and laid onto each plane with one matrix, so the art stays on the plane.
 */

const VIEW = { w: 800, h: 640 }
const CX = 440
const W = 190 // half the plane's width
const H = 95 // half the plane's height
const T = 8 // plane thickness

const layers = [
  {
    key: 'agents',
    y: 150,
    collapsed: 110,
    title: 'Agents',
    body: 'Upgrade Assistant, Sentinels and your Workbenches agents',
    color: '#747AF6',
  },
  {
    key: 'context',
    y: 280,
    collapsed: 0,
    title: 'Context',
    body: 'Live map of clusters, cloud, Terraform and GitOps',
    color: '#66C7FF',
  },
  {
    key: 'guardrails',
    y: 410,
    collapsed: -110,
    title: 'Guardrails',
    body: 'Sandboxed runs, approved models and reviewed PRs',
    color: '#99F5D5',
  },
] as const

const triggers = [LinearLogo, SlackLogo, PagerDutyLogo, ClockIcon]
const tools = [PrometheusLogo, LokiLogo, GitHubLogo]

const line = 'rgba(255,255,255,0.22)'
const faint = 'rgba(255,255,255,0.07)'

/** Lays flat -1..1 art onto the plane centred at y. */
const onPlane = (y: number) =>
  `translate(${CX} ${y}) matrix(${W / 2} ${H / 2} ${-W / 2} ${H / 2} 0 0)`

const grid = [-0.5, 0, 0.5]

function Plane({
  y,
  color,
  children,
}: React.PropsWithChildren<{ y: number; color: string }>) {
  return (
    <g>
      {/* Thickness: the two visible side faces. */}
      <path
        d={`M${CX - W} ${y} L${CX} ${y + H} L${CX} ${y + H + T} L${CX - W} ${y + T}Z`}
        fill="#0C0D10"
        stroke={line}
        strokeWidth={1}
      />
      <path
        d={`M${CX} ${y + H} L${CX + W} ${y} L${CX + W} ${y + T} L${CX} ${y + H + T}Z`}
        fill="#15171C"
        stroke={line}
        strokeWidth={1}
      />
      <g transform={onPlane(y)}>
        <rect
          x={-1}
          y={-1}
          width={2}
          height={2}
          fill="#1B1E25"
          stroke={line}
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        {grid.map((g) => (
          <g key={g}>
            <line
              x1={g}
              y1={-1}
              x2={g}
              y2={1}
              stroke={faint}
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={-1}
              y1={g}
              x2={1}
              y2={g}
              stroke={faint}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
        <g style={{ color }}>{children}</g>
      </g>
    </g>
  )
}

/** Agents layer: three agent cards around the Plural mark. */
function AgentsArt() {
  const cards = [
    [-0.82, -0.82],
    [0.22, -0.82],
    [-0.82, 0.3],
  ]
  return (
    <>
      {cards.map(([x, y], i) => (
        <g key={i}>
          <rect
            x={x}
            y={y}
            width={0.6}
            height={0.48}
            rx={0.06}
            fill={i === 0 ? 'rgba(116,122,246,0.16)' : 'rgba(255,255,255,0.04)'}
            stroke={i === 0 ? 'currentColor' : line}
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x={x + 0.08}
            y={y + 0.1}
            width={0.3}
            height={0.06}
            rx={0.03}
            fill={i === 0 ? 'currentColor' : 'rgba(255,255,255,0.25)'}
          />
          <rect
            x={x + 0.08}
            y={y + 0.24}
            width={0.42}
            height={0.05}
            rx={0.025}
            fill="rgba(255,255,255,0.12)"
          />
        </g>
      ))}
      {/* Plural mark, lying on the plane. */}
      <g
        transform="translate(0.52 0.55) scale(0.0085) translate(-32 -39)"
        fill="currentColor"
      >
        <path d="M31.8223 51.3445C38.469 51.3445 43.8573 45.9562 43.8573 39.3095C43.8573 32.6627 38.469 27.2744 31.8223 27.2744C25.1755 27.2744 19.7873 32.6627 19.7873 39.3095C19.7873 45.9562 25.1755 51.3445 31.8223 51.3445Z" />
        <path d="M20.0558 71.3084V61.4383H51.9101C53.0289 61.4383 53.9372 60.5203 53.9372 59.3894V7.31055H64.0001V67.2279C64.0001 71.3106 59.6971 71.3106 59.6971 71.3106H20.0558V71.3084Z" />
        <path d="M43.9422 7.31055V17.1807H12.09C10.9712 17.1807 10.0629 18.0987 10.0629 19.2295V71.3084H0V11.3932C0 7.31055 4.30297 7.31055 4.30297 7.31055H43.9422V7.31055Z" />
      </g>
    </>
  )
}

/** Context layer: a small resource graph. */
const nodes: [number, number][] = [
  [-0.6, -0.55],
  [0.05, -0.7],
  [0.62, -0.35],
  [-0.15, -0.05],
  [-0.7, 0.4],
  [0.5, 0.35],
  [0.0, 0.68],
]
const edges: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [1, 3],
  [3, 4],
  [3, 5],
  [2, 5],
  [4, 6],
  [5, 6],
]

function ContextArt() {
  return (
    <>
      {edges.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={nodes[a][0]}
          y1={nodes[a][1]}
          x2={nodes[b][0]}
          y2={nodes[b][1]}
          stroke="currentColor"
          strokeOpacity={0.45}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 3 ? 0.09 : 0.055}
          fill={i === 3 ? 'currentColor' : '#1B1E25'}
          stroke="currentColor"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </>
  )
}

/** Guardrails layer: nested boundaries around an approved change. */
function GuardrailsArt() {
  return (
    <>
      {[0.8, 0.55, 0.3].map((r) => (
        <rect
          key={r}
          x={-r}
          y={-r}
          width={r * 2}
          height={r * 2}
          rx={0.08}
          fill="none"
          stroke="currentColor"
          strokeOpacity={r === 0.3 ? 0.9 : 0.35}
          strokeDasharray={r === 0.8 ? '4 4' : undefined}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {/* The approved change, inside every boundary. */}
      <rect
        x={-0.14}
        y={-0.14}
        width={0.28}
        height={0.28}
        rx={0.04}
        fill="currentColor"
        fillOpacity={0.85}
      />
    </>
  )
}

const art = {
  agents: AgentsArt,
  context: ContextArt,
  guardrails: GuardrailsArt,
}

function LogoRow({
  logos,
  x,
  y,
  show,
}: {
  logos: React.ComponentType<{ size?: number }>[]
  x: number
  y: number
  show: boolean
}) {
  return (
    <motion.g
      initial={false}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.4, delay: show ? 0.5 : 0 }}
    >
      {logos.map((Logo, i) => (
        <g
          key={i}
          transform={`translate(${x + i * 34} ${y})`}
          style={{ color: '#EBEFF0' }}
        >
          <circle
            r={17}
            fill="#1B1E25"
            stroke={line}
          />
          <g transform="translate(-8 -8)">
            <Logo size={16} />
          </g>
        </g>
      ))}
    </motion.g>
  )
}

/** A dashed connector whose dashes flow toward the stack. */
function Flow({ d, run }: { d: string; run: boolean }) {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke="#66C7FF"
      strokeOpacity={0.6}
      strokeWidth={1.25}
      strokeDasharray="4 5"
      initial={false}
      animate={run ? { strokeDashoffset: [18, 0] } : { strokeDashoffset: 0 }}
      transition={
        run ? { duration: 3, ease: 'linear', repeat: Infinity } : undefined
      }
    />
  )
}

/**
 * Labels sit beside the stack only when the diagram itself has room for them,
 * whatever the viewport (the two-column layout makes it narrow on laptops).
 */
function useHasRoom(ref: React.RefObject<HTMLDivElement | null>) {
  const [room, setRoom] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setRoom(entry.contentRect.width >= 620)
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return room
}

export function PlatformStack() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  // Entrances play once; the flowing connectors run only while on screen.
  const onScreen = useInView(ref, { amount: 0 })
  const reduced = useReducedMotion()
  const spread = inView || !!reduced
  const wide = useHasRoom(ref)

  // Narrow screens drop the label column and list the layers below.
  const viewBox = wide
    ? `0 0 ${VIEW.w} ${VIEW.h}`
    : `220 40 ${VIEW.w - 220} ${VIEW.h - 40}`

  return (
    <div
      style={shotThemes.dark as React.CSSProperties}
      className="relative grid gap-10 overflow-hidden rounded-[16px] bg-(--s-stage) bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:16px_16px] p-[clamp(24px,5vw,64px)] text-(--s-text) xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] xl:items-center"
    >
      <div className="flex max-w-[640px] flex-col gap-5">
        <h2 className="text-heading-md m-0 text-balance text-(--s-text)">
          Agents, context and guardrails in one platform
        </h2>
        <p className="m-0 text-lg text-balance text-(--s-light)">
          Every agent works from the same live context, runs under the same
          guardrails and connects to the tools you already use.
        </p>
      </div>

      <div
        ref={ref}
        className="relative"
      >
        <svg
          viewBox={viewBox}
          className="block h-auto w-full overflow-visible"
          role="img"
          aria-label="Plural stacks agents on a live context layer and a guardrails layer, triggered from Linear, Slack, PagerDuty or a schedule, and connected to your tools such as Prometheus, Loki and GitHub."
        >
          {/* Vertical rails between the layers. */}
          {[CX - W, CX, CX + W].map((x) => (
            <line
              key={x}
              x1={x}
              y1={x === CX ? 150 + H : 150}
              x2={x}
              y2={x === CX ? 410 + H : 410}
              stroke={line}
              strokeDasharray="2 4"
            />
          ))}

          {/* Triggers feed the agents layer; tools feed the guardrails layer. */}
          <Flow
            d={`M650 112 C 610 112, 640 150, ${CX + W - 6} 150`}
            run={spread && onScreen && !reduced}
          />
          <Flow
            d={`M${CX} 562 L${CX} ${410 + H + T + 4}`}
            run={spread && onScreen && !reduced}
          />

          {[...layers].reverse().map((layer) => {
            const Art = art[layer.key]
            return (
              <motion.g
                key={layer.key}
                initial={false}
                animate={{ y: spread ? 0 : layer.collapsed }}
                transition={{ duration: 0.9, ease: [0.4, 0, 0.2, 1] }}
              >
                <Plane
                  y={layer.y}
                  color={layer.color}
                >
                  <Art />
                </Plane>
              </motion.g>
            )
          })}

          {/* Leader lines to the labels (wide screens only). */}
          {wide &&
            layers.map((layer) => (
              <motion.line
                key={layer.key}
                x1={224}
                y1={layer.y}
                x2={CX - W - 6}
                y2={layer.y}
                stroke={line}
                initial={false}
                animate={{ opacity: spread ? 1 : 0 }}
                transition={{ delay: spread ? 0.6 : 0 }}
              />
            ))}

          <LogoRow
            logos={triggers}
            x={667}
            y={112}
            show={spread}
          />
          <LogoRow
            logos={tools}
            x={CX - 34}
            y={580}
            show={spread}
          />
          <text
            x={718}
            y={148}
            textAnchor="middle"
            fill="#A1A5B0"
            fontSize={13}
            className="font-console"
          >
            Triggers
          </text>
          <text
            x={CX}
            y={620}
            textAnchor="middle"
            fill="#A1A5B0"
            fontSize={13}
            className="font-console"
          >
            Your clusters and tools
          </text>
        </svg>

        {wide && (
          <div className="pointer-events-none absolute inset-0">
            {layers.map((layer, i) => (
              <motion.div
                key={layer.key}
                initial={false}
                animate={{ opacity: spread ? 1 : 0, x: spread ? 0 : -8 }}
                transition={{ delay: spread ? 0.5 + i * 0.1 : 0 }}
                className="absolute left-0 flex w-[27%] -translate-y-1/2 flex-col gap-1"
                style={{ top: `${(layer.y / VIEW.h) * 100}%` }}
              >
                <span
                  className="font-console text-[14px] font-semibold"
                  style={{ color: layer.color }}
                >
                  {layer.title}
                </span>
                <span className="font-console text-[12px] leading-[1.35] text-(--s-muted)">
                  {layer.body}
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {!wide && (
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-3">
          {layers.map((layer) => (
            <li
              key={layer.key}
              className="flex flex-col gap-1"
            >
              <span
                className="font-console text-[15px] font-semibold"
                style={{ color: layer.color }}
              >
                {layer.title}
              </span>
              <span className="font-console text-[13px] text-(--s-muted)">
                {layer.body}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
