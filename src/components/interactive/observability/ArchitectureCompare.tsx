'use client'

import { Fragment, useRef, useState } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import {
  Chip,
  Contours,
  radius,
  type ShotTheme,
  shotThemes,
  ui,
} from '@/components/product/shotKit'
import { cn } from '@/utils/cn'

import {
  ARCH,
  type ArchNode,
  type ArchSide,
  type Mode,
  type TelemetryProduct,
} from './archConfigs'

/*
 * Plural Telemetry next to its Grafana peer at a typical production load, in
 * the product-shot language: a stage, components as tiles in labelled
 * groups, and the write and read paths as lines with packets running along
 * them, labelled with what they carry.
 *
 * Each side is two lanes (write on the left, read on the right) over shared
 * rows down to object storage, drawn at the same scale on both sides. Sides
 * sit next to each other when the diagram is at least 768px wide, and stack
 * below that.
 */

const QUERY_LOAD = 2
const MAX_PODS = 24

const pathColor: Record<ShotTheme, Record<Mode, string>> = {
  dark: { write: '#747AF6', read: '#3CECAF' },
  light: { write: '#5D63F4', read: '#0E9F73' },
}

/** Writes are a solid line, reads a dashed one, so they differ without color. */
function pathLine(
  color: string,
  mode: Mode,
  axis: 'x' | 'y'
): React.CSSProperties {
  if (mode === 'write') return { backgroundColor: color }
  const dir = axis === 'x' ? 'to right' : 'to bottom'
  return {
    backgroundImage: `linear-gradient(${dir}, ${color} 0 4px, transparent 4px 7px)`,
    backgroundSize: axis === 'x' ? '7px 100%' : '100% 7px',
  }
}

const PRODUCT_OPTIONS: { value: TelemetryProduct; label: string }[] = [
  { value: 'logs', label: 'Logs' },
  { value: 'metrics', label: 'Metrics' },
  { value: 'traces', label: 'Traces' },
]

/** "Alloy · OTel · Fluent Bit" becomes chips; a lead-in before ":" stays text. */
function splitLabel(text: string) {
  const [lead, list] = text.includes(': ') ? text.split(': ') : [null, text]
  return { lead, items: list.split(' · ') }
}

export function ArchitectureCompare({
  theme = 'light',
}: {
  theme?: ShotTheme
}) {
  const [product, setProduct] = useState<TelemetryProduct>('logs')
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.2 })
  const reduced = useReducedMotion()
  const cfg = ARCH[product]
  const colors = pathColor[theme]

  return (
    <figure className="m-0">
      <div
        ref={ref}
        data-theme={theme}
        style={shotThemes[theme] as React.CSSProperties}
        className={cn(
          'font-console @container relative overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) text-(--s-text)'
        )}
      >
        <Contours />
        <div className="relative flex flex-col gap-4 p-[clamp(12px,3vw,32px)]">
          {/* Header: legend and signal picker */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
              {(['write', 'read'] as const).map((mode) => (
                <span
                  key={mode}
                  className={cn('flex items-center gap-2', ui.light)}
                >
                  <span
                    className="h-0.5 w-5"
                    style={pathLine(colors[mode], mode, 'x')}
                  />
                  {mode === 'write' ? 'Write path' : 'Read path'}
                </span>
              ))}
            </div>
            <div
              role="group"
              aria-label="Signal"
              className={cn(
                'flex gap-0.5 border p-0.5',
                radius.card,
                ui.line,
                ui.fill
              )}
            >
              {PRODUCT_OPTIONS.map((o) => {
                const on = o.value === product
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setProduct(o.value)}
                    className={cn(
                      'px-3 py-1 text-[12px] font-semibold transition-colors',
                      radius.inner,
                      on
                        ? 'bg-(--s-card) text-(--s-text) shadow-[0_0_0_1px_var(--s-line-strong)]'
                        : cn(ui.xlight, 'hover:text-(--s-text)')
                    )}
                  >
                    {o.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid items-start gap-3 @3xl:grid-cols-2">
            <Side
              side={cfg.ours}
              level={cfg.defaultLevel}
              ours
              colors={colors}
              live={inView && !reduced}
            />
            <Side
              side={cfg.peer}
              level={cfg.defaultLevel}
              ours={false}
              colors={colors}
              live={inView && !reduced}
            />
          </div>
        </div>
      </div>
      <figcaption className="text-muted mt-3 text-[13px] leading-relaxed">
        Illustrative sizing at {cfg.levels[cfg.defaultLevel]}, from vendor
        capacity guides. Not benchmark results.
      </figcaption>
    </figure>
  )
}

/* ── One side ─────────────────────────────────────────────────────────────
   Both sides use the same tiles, groups and spacing, so the difference in
   size is the difference in what you run. Components sit as tiles inside
   labelled groups (write, read, background); shared rows (coordination,
   storage) span the side. The two paths run behind everything, and what
   travels along them is written on the line. */

function Side({
  side,
  level,
  ours,
  colors,
  live,
}: {
  side: ArchSide
  level: number
  ours: boolean
  colors: Record<Mode, string>
  live: boolean
}) {
  const node = (id: string) => side.nodes.find((n) => n.id === id)
  const tile = (id: string) => {
    const n = node(id)
    return n ? (
      <Tile
        node={n}
        count={n.pods ? n.pods(level, QUERY_LOAD) : 0}
        ours={ours}
      />
    ) : null
  }
  const stack = (ids: string[]) =>
    ids
      .filter((id) => node(id))
      .map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <InnerGap />}
          {tile(id)}
        </Fragment>
      ))

  const replicas = node('ing')?.sub?.match(/RF=(\d)/)?.[1]
  const ring = node('ring') ?? node('control')
  const rings = ring ? splitLabel(ring.label) : null

  return (
    <section
      className={cn(
        'flex min-w-0 flex-col border p-3',
        radius.card,
        ui.card,
        ours && 'border-[#747AF6]/60'
      )}
    >
      <header className="mb-3 flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3
          className={cn(
            'm-0 text-[15px] font-semibold',
            ours && 'text-[#747AF6]'
          )}
        >
          {side.title}
        </h3>
        <span className={cn('text-[12px]', ui.xlight)}>
          {ours ? 'Writers and stateless readers on S3' : 'Microservices mode'}
        </span>
      </header>

      <div className="relative flex flex-col">
        <Paths
          colors={colors}
          live={live}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <Client node={node('agents')} />
          <Client node={node('grafana')} />
        </div>
        <Gap
          write="Ingest"
          read="Query"
        />

        <div className="grid grid-cols-2 items-start gap-2.5">
          <Group
            label="Write"
            color={colors.write}
          >
            {ours ? (
              tile('writers')
            ) : (
              <>
                {tile('dist')}
                <InnerGap label={replicas ? `${replicas} copies` : undefined} />
                {tile('ing')}
              </>
            )}
          </Group>
          <Group
            label="Read"
            color={colors.read}
          >
            {ours
              ? tile('readers')
              : stack(['fe', 'sched', 'querier', 'gw', 'cache'])}
          </Group>
        </div>
        <Gap />

        <Shared label="Coordination">
          {rings?.lead ? (
            <div className="flex min-w-0 flex-wrap items-center gap-1">
              <span className="mr-1 text-[12px] font-semibold first-letter:uppercase">
                {rings.lead}
              </span>
              {rings.items.map((r) => (
                <Chip
                  key={r}
                  className="font-normal"
                >
                  {r}
                </Chip>
              ))}
            </div>
          ) : (
            <span className="text-[12px] font-semibold">{ring?.label}</span>
          )}
        </Shared>

        {!ours && (
          <>
            <Gap />
            <Group label="Background">
              <div className="grid grid-cols-2 gap-2.5">
                {tile('compactor')}
                {tile('extra')}
              </div>
            </Group>
          </>
        )}

        <Gap
          write={ours ? 'Flush to S3' : 'Flush chunks'}
          read={ours ? 'Read from S3' : 'Fetch chunks'}
        />
        <Shared label="Object storage">
          {ours && (
            <div className="grid grid-cols-2 gap-2.5">{tile('slate')}</div>
          )}
        </Shared>
      </div>

      <Stats items={side.stats(level, QUERY_LOAD)} />
    </section>
  )
}

/* ── Pieces ───────────────────────────────────────────────────────────── */

const groupLabel = 'text-[10px] font-semibold tracking-[0.06em] uppercase'

/** Agents or Grafana: a plain card with its tools as chips. */
function Client({ node }: { node?: ArchNode }) {
  if (!node) return null
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 border border-(--s-line-strong) bg-(--s-card) px-2.5 py-2',
        radius.inner
      )}
    >
      <span className="text-[12px] font-semibold">{node.label}</span>
      {node.sub && (
        <div className="flex min-w-0 flex-wrap gap-1">
          {splitLabel(node.sub).items.map((item) => (
            <Chip
              key={item}
              className="font-normal"
            >
              {item}
            </Chip>
          ))}
        </div>
      )}
    </div>
  )
}

/** A labelled frame around tiles. It's see-through, so the path shows. */
function Group({
  label,
  color,
  children,
}: React.PropsWithChildren<{ label: string; color?: string }>) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col border p-2 pt-1.5',
        radius.card,
        !color && 'border-dashed border-(--s-line-strong)'
      )}
      style={
        color
          ? { borderColor: `color-mix(in srgb, ${color} 45%, transparent)` }
          : undefined
      }
    >
      <span
        className={cn(groupLabel, 'mb-1.5', !color && ui.xlight)}
        style={color ? { color } : undefined}
      >
        {label}
      </span>
      {children}
    </div>
  )
}

/** A row both paths pass through: coordination, storage. */
function Shared({
  label,
  children,
}: React.PropsWithChildren<{ label: string }>) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 border px-2.5 py-2',
        radius.card,
        ui.line,
        label === 'Object storage' ? ui.fillTwo : 'bg-(--s-card)'
      )}
    >
      <span className={cn(groupLabel, ui.xlight)}>{label}</span>
      {children}
    </div>
  )
}

/** One component: its name, replica count and a dot per pod. */
function Tile({
  node,
  count,
  ours,
}: {
  node: ArchNode
  count: number
  ours: boolean
}) {
  const shown = Math.min(count, MAX_PODS)
  const stateful = node.tone === 'stateful'
  // Only the notes that carry the argument: where state lives.
  const notes = (node.sub ? splitLabel(node.sub).items : []).filter((t) =>
    /stateless|cache|WAL|PVC/i.test(t)
  )

  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 border px-2 py-1.5',
        radius.inner,
        ours
          ? 'border-[#747AF6]/50 bg-(--s-card) bg-[linear-gradient(rgb(116_122_246/0.07),rgb(116_122_246/0.07))]'
          : cn(ui.fill, ui.line)
      )}
    >
      <div className="flex min-w-0 items-baseline justify-between gap-2">
        <span className="font-console-mono min-w-0 text-[11.5px] [overflow-wrap:anywhere]">
          {node.label}
        </span>
        {count > 0 && (
          <span
            className={cn(
              'font-console-mono shrink-0 text-[11px] tabular-nums',
              ui.xlight
            )}
          >
            ×{count}
          </span>
        )}
      </div>
      {notes.length > 0 && (
        <div className="flex min-w-0 flex-wrap gap-1">
          {notes.map((n) => (
            <Chip
              key={n}
              tone={/WAL|PVC/.test(n) ? 'warning' : 'neutral'}
              className="font-normal"
            >
              {n}
            </Chip>
          ))}
        </div>
      )}
      {count > 0 && (
        <div className="flex flex-wrap gap-[3px]">
          {Array.from({ length: shown }, (_, i) => (
            <motion.span
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.012, duration: 0.2 }}
              className="size-[7px] rounded-[2px]"
              style={{
                backgroundColor: ours
                  ? '#747AF6'
                  : stateful
                    ? 'var(--s-muted)'
                    : 'var(--s-line-strong)',
              }}
            />
          ))}
          {count > shown && (
            <span
              className={cn(
                'font-console-mono text-[9px] leading-[7px]',
                ui.xlight
              )}
            >
              +{count - shown}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

const lineLabel =
  'absolute top-1/2 -translate-y-1/2 text-[11px] whitespace-nowrap'
// Lane centers: the two lanes are grid-cols-2 with a 10px gap.
const WRITE_X = 'left-[calc((100%-10px)/4+8px)]'
const READ_X = 'left-[calc(75%+2.5px+8px)]'

/** Space between rows; the path lines show through it, labelled. */
function Gap({ write, read }: { write?: string; read?: string }) {
  return (
    <div className="relative h-7">
      {write && (
        <span className={cn(lineLabel, WRITE_X, ui.xlight)}>{write}</span>
      )}
      {read && <span className={cn(lineLabel, READ_X, ui.xlight)}>{read}</span>}
    </div>
  )
}

/** Space between tiles inside a group, on that group's lane. */
function InnerGap({ label }: { label?: string }) {
  return (
    <div className="relative h-5">
      {label && (
        <span className={cn(lineLabel, 'left-[calc(50%+8px)]', ui.xlight)}>
          {label}
        </span>
      )}
    </div>
  )
}

const PACKETS = 3
const TRIP = 4.2 // seconds from top to bottom

/**
 * The write path down the left lane and the read path up the right one,
 * each a single line from the clients to object storage. Packets make the
 * whole trip, passing behind the cards, so they glide instead of hopping.
 */
function Paths({
  colors,
  live,
}: {
  colors: Record<Mode, string>
  live: boolean
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 grid grid-cols-2 gap-2.5 overflow-hidden"
    >
      {(['write', 'read'] as const).map((mode) => {
        const color = colors[mode]
        const up = mode === 'read'
        return (
          <div
            key={mode}
            className="relative"
          >
            <span
              className="absolute top-0 bottom-0 left-1/2 w-[1.5px] -translate-x-1/2 opacity-70"
              style={pathLine(color, mode, 'y')}
            />
            {live &&
              Array.from({ length: PACKETS }, (_, k) => (
                <motion.span
                  key={k}
                  className="absolute left-1/2 size-[5px] -translate-x-1/2 rounded-full"
                  style={{
                    backgroundColor: color,
                    boxShadow: `0 0 6px ${color}`,
                  }}
                  initial={{ top: up ? '100%' : '0%' }}
                  animate={{ top: up ? ['100%', '0%'] : ['0%', '100%'] }}
                  transition={{
                    duration: TRIP,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: (k * TRIP) / PACKETS,
                  }}
                />
              ))}
          </div>
        )
      })}
    </div>
  )
}

function Stats({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl
      className={cn(
        'mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 @sm:grid-cols-4',
        ui.line
      )}
    >
      {items.map((s) => (
        <div
          key={s.label}
          className="flex min-w-0 flex-col-reverse"
        >
          <dt
            className={cn(
              'text-[11px] leading-tight first-letter:uppercase',
              ui.xlight
            )}
          >
            {s.label}
          </dt>
          <dd className="m-0 text-[15px] font-semibold tabular-nums">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
