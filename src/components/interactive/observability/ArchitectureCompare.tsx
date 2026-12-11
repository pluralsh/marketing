'use client'

import { Fragment, useRef, useState } from 'react'

import { motion, useInView, useReducedMotion } from 'motion/react'

import {
  Chip,
  type ShotTheme,
  shotThemes,
  ui,
} from '@/components/product/shotKit'
import { SiFluentbit, SiOpentelemetry } from 'react-icons/si'

import { LokiLogo, PrometheusLogo } from '@/components/product/integrationLogos'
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

/** "5 TB/day", "8M active series", "100k spans/s": the load the pods are sized for. */
function sizing(
  product: TelemetryProduct,
  cfg: { levels: string[]; defaultLevel: number; levelLabel: string }
) {
  const level = cfg.levels[cfg.defaultLevel]
  return product === 'logs' ? level : `${level} ${cfg.levelLabel.toLowerCase()}`
}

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
    // Bleeds past the section gutter to the rails, like the page's other
    // full-width bands: no stage, the two sides split by a hairline.
    <figure className="-mx-gutter my-0">
      <div
        ref={ref}
        data-theme={theme}
        style={shotThemes[theme] as React.CSSProperties}
        className={cn(
          'font-console @container relative border-y text-(--s-text)',
          ui.line,
          'bg-(--s-card)'
        )}
      >
        <div className="relative flex flex-col">
          {/* Header: legend and signal picker */}
          <div
            className={cn(
              'flex flex-wrap items-center justify-between gap-3 border-b py-3',
              PAD,
              ui.line
            )}
          >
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
              <span className={cn('flex items-center gap-2', ui.light)}>
                <span className="size-[7px] rounded-[2px] bg-(--s-line-strong)" />
                One pod
              </span>
              <span className={cn('flex items-center gap-1.5', ui.light)}>
                <DiskIcon className="text-[#C98A00]" />
                Data on local disk
              </span>
              <span className={cn('flex items-center gap-2', ui.light)}>
                <span className="h-2.5 w-4 rounded-[3px] border border-dashed border-(--s-line-strong)" />
                Cache
              </span>
            </div>
            <div
              role="group"
              aria-label="Signal"
              className={cn(
                'flex gap-0.5 border p-0.5',
                OUTER,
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
                      INNER,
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

          <div className="grid @3xl:grid-cols-2">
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
              className={cn('border-t @3xl:border-t-0 @3xl:border-l', ui.line)}
            />
          </div>
        </div>
      </div>
      <figcaption className="text-muted px-gutter mt-3 text-[13px] leading-relaxed">
        Illustrative sizing at {sizing(product, cfg)}, from vendor capacity
        guides. Not benchmark results.
      </figcaption>
    </figure>
  )
}

/** Groups, shared rows and the signal picker; tiles nest inside at 3px. */
const OUTER = 'rounded-[6px]'
/** Tiles, client cards and buttons: sharper than the shot kit's 6px. */
const INNER = 'rounded-[3px]'

/** Inner padding of the band and its two sides. */
const PAD = 'px-[clamp(12px,2vw,24px)]'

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
  className,
}: {
  side: ArchSide
  level: number
  ours: boolean
  colors: Record<Mode, string>
  live: boolean
  className?: string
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
  // Tempo's metrics-generator is fed by the distributors: a write component.
  const generator = node('gw')?.label.startsWith('metrics-gen') ?? false
  const ring = node('ring') ?? node('control')
  const rings = ring ? splitLabel(ring.label) : null

  return (
    <section className={cn('flex min-w-0 flex-col py-4', PAD, className)}>
      <header className="mb-3 flex min-w-0 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3
          className={cn(
            'm-0 flex items-center gap-2 text-[15px] font-semibold',
            ours && 'text-[#747AF6]'
          )}
        >
          <ProductLogo title={side.title} />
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
          {/* Left column: Write, then (Grafana) the background jobs, which
              fill the space beside the taller read group. */}
          <div className="flex min-w-0 flex-col gap-5">
            <Group
              label="Write"
              color={colors.write}
            >
              {ours ? (
                tile('writers')
              ) : (
                <>
                  {tile('dist')}
                  <InnerGap
                    label={replicas ? `${replicas} copies` : undefined}
                  />
                  {tile('ing')}
                  {generator && (
                    <>
                      <InnerGap />
                      {tile('gw')}
                    </>
                  )}
                </>
              )}
            </Group>
            {!ours && (
              <Group label="Background">{stack(['compactor', 'extra'])}</Group>
            )}
          </div>
          <Group
            label="Read"
            color={colors.read}
          >
            {ours
              ? tile('readers')
              : stack(
                  generator
                    ? ['fe', 'sched', 'querier', 'cache']
                    : ['fe', 'sched', 'querier', 'gw', 'cache']
                )}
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
            <span className="flex items-center gap-2 text-[12px] font-semibold">
              {/kubernetes/i.test(ring?.label ?? '') && (
                <StackLogo
                  src="/images/logos/stack/kubernetes.svg"
                  alt=""
                />
              )}
              {ring?.label}
            </span>
          )}
        </Shared>

        <Gap
          write={ours ? 'Flush to S3' : 'Flush chunks'}
          read={ours ? 'Read from S3' : 'Fetch chunks'}
        />
        <Shared
          label="Object storage"
          aside={<StorageProviders />}
        >
          {ours ? (
            <div className="grid grid-cols-2 gap-2.5">{tile('slate')}</div>
          ) : (
            node('store')?.sub && (
              <div className="flex flex-wrap gap-1">
                <Chip className="font-normal">{node('store')?.sub}</Chip>
              </div>
            )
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
        INNER
      )}
    >
      <span className="flex items-center gap-2 text-[12px] font-semibold">
        {node.id === 'grafana' && (
          <StackLogo
            src="/images/logos/stack/grafana.svg"
            alt=""
          />
        )}
        {node.label}
      </span>
      {node.id === 'grafana' ? (
        <span className={cn('text-[11px]', ui.xlight)}>
          Dashboards and Explore
        </span>
      ) : (
        node.sub && (
          <div className="flex min-w-0 flex-wrap gap-1">
            {splitLabel(node.sub).items.map((item) => (
              <Chip
                key={item}
                className="font-normal"
              >
                <AgentLogo name={item} />
                {item}
              </Chip>
            ))}
          </div>
        )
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
        OUTER,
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
  aside,
  children,
}: React.PropsWithChildren<{ label: string; aside?: React.ReactNode }>) {
  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 border px-2.5 py-2',
        OUTER,
        ui.line,
        label === 'Object storage' ? ui.fillTwo : 'bg-(--s-card)'
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn(groupLabel, ui.xlight)}>{label}</span>
        {aside}
      </div>
      {children}
    </div>
  )
}

/** One component: its name, a square per pod ending in the count, then notes. */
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
  const cache = node.tone === 'cache'
  const subs = node.sub ? splitLabel(node.sub).items : []
  // "×3 pools" splits the pod count, so it joins the count: "×6, 3 pools".
  const pools = subs.map((t) => t.match(/^×(\d+) pools?$/)?.[1]).find(Boolean)
  // Replication is on the line ("3 copies"), so it's not repeated here.
  const notes = [
    ...subs.filter((t) => !/^RF=/.test(t) && !/^×\d+ pools?$/.test(t)),
    // Readers combine every writer's shard to answer a query.
    ...(node.id === 'readers' ? ['merges shards over gRPC'] : []),
    // Recent data is still only in the ingesters' memory.
    ...(node.id === 'querier' ? ['also reads ingesters'] : []),
  ]

  return (
    <div
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 border px-2 py-1.5',
        INNER,
        ours
          ? 'border-[#747AF6]/50 bg-(--s-card) bg-[linear-gradient(rgb(116_122_246/0.07),rgb(116_122_246/0.07))]'
          : cn(ui.fill, ui.line),
        cache && 'border-dashed border-(--s-line-strong)'
      )}
    >
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <span className="font-console-mono flex min-w-0 items-center gap-1.5 text-[11.5px] [overflow-wrap:anywhere]">
          {stateful && (
            <DiskIcon
              className="shrink-0 text-[#C98A00]"
              title="Keeps data on local disk"
            />
          )}
          {splitLabel(node.label).items.join(' + ')}
        </span>
        {count > 0 && (
          <div
            className="flex flex-wrap items-center gap-[3px]"
            aria-label={`${count} pods`}
          >
            {Array.from({ length: shown }, (_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.012, duration: 0.2 }}
                className="size-[7px] rounded-[2px]"
                style={{
                  backgroundColor: ours ? '#747AF6' : 'var(--s-line-strong)',
                }}
              />
            ))}
            <span
              className={cn(
                'font-console-mono ml-1 text-[11px] leading-none tabular-nums',
                ui.light
              )}
            >
              {count > shown && '… '}×{count}
              {pools && `, ${pools} pools`}
            </span>
          </div>
        )}
      </div>
      {notes.length > 0 && (
        <p className={cn('m-0 text-[11px] leading-snug', ui.light)}>
          {notes.map((n, i) => (
            <Fragment key={n}>
              {i > 0 && ', '}
              <span className={cn(/WAL|PVC|head/.test(n) && 'text-[#B07800]')}>
                {n}
              </span>
            </Fragment>
          ))}
        </p>
      )}
    </div>
  )
}

const lineLabel =
  'absolute top-1/2 max-w-[calc(25%-14px)] -translate-y-1/2 text-[11px] leading-tight'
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
        <span
          className={cn(
            lineLabel,
            'left-[calc(50%+8px)] max-w-[calc(50%-12px)]',
            ui.xlight
          )}
        >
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
          className="flex min-w-0 flex-col"
        >
          <dt
            className={cn(
              'order-2 text-[11px] leading-tight first-letter:uppercase',
              ui.xlight
            )}
          >
            {s.label}
          </dt>
          <dd className="order-1 m-0 text-[15px] font-semibold tabular-nums">
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/* ── Logos ────────────────────────────────────────────────────────────── */

function StackLogo({
  src,
  alt,
  size = 14,
}: {
  src: string
  alt: string
  size?: number
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny static SVG
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      className="shrink-0"
    />
  )
}

/** The product's own mark next to each side's title. */
function ProductLogo({ title }: { title: string }) {
  if (title.startsWith('Plural'))
    return (
      // The Plural mark from the site logo, in console purple.
      <svg
        viewBox="0 7 64 64.5"
        width={16}
        height={16}
        fill="#747AF6"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M31.82 51.34a12.04 12.04 0 1 0 0-24.07 12.04 12.04 0 0 0 0 24.07Z" />
        <path d="M20.06 71.31v-9.87h31.85c1.12 0 2.03-.92 2.03-2.05V7.31H64v59.92c0 4.08-4.3 4.08-4.3 4.08H20.06Z" />
        <path d="M43.94 7.31v9.87H12.09c-1.12 0-2.03.92-2.03 2.05v52.08H0V11.39c0-4.08 4.3-4.08 4.3-4.08h39.64Z" />
      </svg>
    )
  if (title.includes('Loki')) return <LokiLogo size={18} />
  if (title.includes('Tempo'))
    return (
      <StackLogo
        src="/images/logos/stack/tempo.svg"
        alt=""
        size={18}
      />
    )
  return (
    <StackLogo
      src="/images/logos/stack/grafana.svg"
      alt=""
      size={18}
    />
  )
}

/** Any S3-compatible store: AWS, Google Cloud, Azure. */
function StorageProviders() {
  return (
    <span
      className="flex items-center gap-1.5"
      title="Amazon S3, Google Cloud Storage or Azure Blob Storage"
    >
      {[
        ['/images/clouds/aws-icon-dark.png', 'Amazon S3'],
        ['/images/clouds/gcp-icon.png', 'Google Cloud Storage'],
        ['/images/clouds/azure-icon.png', 'Azure Blob Storage'],
      ].map(([src, alt]) => (
        <StackLogo
          key={src}
          src={src}
          alt={alt}
          size={14}
        />
      ))}
    </span>
  )
}

/** A small disk: the component keeps data on a local volume. */
function DiskIcon({
  className,
  title,
}: {
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 12 12"
      width={11}
      height={11}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <ellipse
        cx="6"
        cy="3"
        rx="4.5"
        ry="1.8"
      />
      <path d="M1.5 3v6c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8V3" />
      <path d="M1.5 6c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8" />
    </svg>
  )
}

/**
 * Each agent's own mark, where one exists: Alloy from grafana/alloy, OTel and
 * Fluent Bit from Simple Icons (react-icons). Promtail has none of its own.
 */
function AgentLogo({ name }: { name: string }) {
  if (/prometheus/i.test(name)) return <PrometheusLogo size={11} />
  if (/alloy/i.test(name))
    return (
      <StackLogo
        src="/images/logos/stack/alloy.svg"
        alt=""
        size={11}
      />
    )
  if (/otel|opentelemetry/i.test(name))
    return (
      <SiOpentelemetry
        size={11}
        aria-hidden="true"
        className="shrink-0"
      />
    )
  if (/fluent/i.test(name))
    return (
      <SiFluentbit
        size={11}
        aria-hidden="true"
        className="shrink-0"
      />
    )
  return null
}
