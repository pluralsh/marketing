'use client'

import { useRef, useState } from 'react'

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
 * the product-shot language: a stage, cards with pod counts, and the write
 * and read paths as colored connectors with packets running down them.
 *
 * Each side is laid out as two lanes (write on the left, read on the right)
 * over shared rows down to object storage, so labels never collide however
 * the side is sized. Sides sit next to each other when the diagram is at
 * least 768px wide, and stack below that.
 */

const QUERY_LOAD = 2
const MAX_PODS = 24

const pathColor: Record<ShotTheme, Record<Mode, string>> = {
  dark: { write: '#747AF6', read: '#66C7FF' },
  light: { write: '#5D63F4', read: '#0B8BD6' },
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
                    className="h-0.5 w-4 rounded-full"
                    style={{ backgroundColor: colors[mode] }}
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

/* ── One side ─────────────────────────────────────────────────────────── */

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
  const pods = (n?: ArchNode) => (n?.pods ? n.pods(level, QUERY_LOAD) : 0)
  const box = (id: string, grow = false) => {
    const n = node(id)
    return n ? (
      <Box
        node={n}
        count={pods(n)}
        ours={ours}
        grow={grow}
      />
    ) : null
  }
  const lanes = (lw: React.ReactNode, lr: React.ReactNode) => (
    <div className="grid grid-cols-2 gap-2.5">
      {lw}
      {lr}
    </div>
  )
  const both = (k: string) =>
    lanes(
      <Link
        key={`${k}w`}
        color={colors.write}
        live={live}
      />,
      <Link
        key={`${k}r`}
        color={colors.read}
        live={live}
        up
      />
    )

  const ing = node('ing')
  const replicas = ing?.sub?.match(/RF=(\d)/)?.[1]

  return (
    <section
      className={cn(
        'flex min-w-0 flex-col gap-0 border p-3',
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

      {lanes(box('agents'), box('grafana'))}

      {ours ? (
        <>
          {lanes(
            <Link
              color={colors.write}
              live={live}
            />,
            <Link
              color={colors.read}
              live={live}
              up
            />
          )}
          <div className="grid grid-cols-2 gap-2.5">
            {box('writers', true)}
            {box('readers', true)}
          </div>
          {both('a')}
          {box('control')}
          {both('b')}
          {box('slate')}
        </>
      ) : (
        <>
          <div className="grid flex-1 grid-cols-2 gap-2.5">
            {/* Write lane */}
            <div className="flex min-w-0 flex-col">
              <Link
                color={colors.write}
                live={live}
              />
              {box('dist')}
              <Link
                color={colors.write}
                live={live}
                label={replicas ? `${replicas} copies` : undefined}
              />
              {box('ing', true)}
            </div>
            {/* Read lane */}
            <div className="flex min-w-0 flex-col">
              <Link
                color={colors.read}
                live={live}
                up
              />
              {box('fe')}
              {node('sched') && (
                <>
                  <Link
                    color={colors.read}
                    live={live}
                    up
                  />
                  {box('sched')}
                </>
              )}
              <Link
                color={colors.read}
                live={live}
                up
              />
              {box('querier')}
              <Link
                color={colors.read}
                live={live}
                up
              />
              {box('gw')}
              <Link
                color={colors.read}
                live={live}
                up
              />
              {box('cache')}
            </div>
          </div>
          {both('a')}
          {box('ring')}
          {both('b')}
          {node('extra') ? (
            <div className="grid grid-cols-2 gap-2.5">
              {box('compactor')}
              {box('extra')}
            </div>
          ) : (
            box('compactor')
          )}
        </>
      )}

      {both('c')}
      {box('store')}

      <Stats items={side.stats(level, QUERY_LOAD)} />
    </section>
  )
}

/* ── Pieces ───────────────────────────────────────────────────────────── */

function Box({
  node,
  count,
  ours,
  grow,
}: {
  node: ArchNode
  count: number
  ours: boolean
  grow?: boolean
}) {
  const tone = node.tone ?? 'stateless'
  const band = tone === 'ring'
  const label = splitLabel(node.label)
  const sub = node.sub ? splitLabel(node.sub) : null
  const shown = Math.min(count, MAX_PODS)
  const stateful = tone === 'stateful'

  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-1.5 border px-2.5 py-2',
        radius.inner,
        grow && 'flex-1',
        band || tone === 'cache' ? 'border-dashed' : '',
        tone === 'store'
          ? cn(ui.fillTwo, ui.line)
          : tone === 'client' || band
            ? cn('bg-transparent', 'border-(--s-line-strong)')
            : ours
              ? 'border-[#747AF6]/50 bg-[#747AF6]/[0.07]'
              : cn(ui.fill, ui.line)
      )}
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <span
          className={cn(
            'min-w-0 text-[12px] font-semibold [overflow-wrap:anywhere]',
            node.pods && 'font-console-mono font-normal'
          )}
          title={node.label}
        >
          {label.lead ?? label.items.join(', ')}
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

      {(label.lead || sub) && (
        <div className="flex min-w-0 flex-wrap gap-1">
          {label.lead &&
            label.items.map((item) => (
              <Chip
                key={item}
                className="font-normal"
              >
                {item}
              </Chip>
            ))}
          {sub?.items.map((item) => (
            <Chip
              key={item}
              tone={
                /disk|wal|pvc/i.test(item) && !/cache/i.test(item)
                  ? 'warning'
                  : 'neutral'
              }
              className="font-normal"
            >
              {item}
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

/** A short vertical connector with a packet travelling along it. */
function Link({
  color,
  live,
  up,
  label,
}: {
  color: string
  live: boolean
  /** Reads travel back up to the query. */
  up?: boolean
  label?: string
}) {
  return (
    <div className="relative mx-auto h-5 w-full">
      <span
        className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 opacity-60"
        style={{ backgroundColor: color }}
      />
      {live && (
        <motion.span
          className="absolute left-1/2 size-[5px] -translate-x-1/2 rounded-full"
          style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
          initial={{ top: up ? '100%' : '0%' }}
          animate={{ top: up ? ['100%', '0%'] : ['0%', '100%'] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        />
      )}
      {label && (
        <span
          className={cn(
            'absolute top-1/2 left-[calc(50%+8px)] -translate-y-1/2 text-[11px] whitespace-nowrap',
            ui.xlight
          )}
        >
          {label}
        </span>
      )}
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
