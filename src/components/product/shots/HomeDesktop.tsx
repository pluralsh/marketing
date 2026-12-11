'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'

import {
  AiSparkleOutlineIcon,
  CheckRoundedIcon,
  CloseIcon,
  DropdownArrowIcon,
  KubernetesAltIcon,
  PrOpenIcon,
} from '../consoleIcons'
import {
  actionButton,
  Chip,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'

/*
 * The console Home (pluralsh/console, components/home/Home.tsx): the fleet at
 * a glance. Health scores heatmap and Upgrades chart with their filter cards,
 * the clusters table with the home columns (cd/clusters/ClustersColumns
 * homeClustersColumns), and the cluster info flyover with its Overview and
 * Health score tabs (cd/clusters/info-flyover). Visitors can filter by health
 * or upgrade state, open any cluster from the heatmap or the table, switch
 * flyover tabs, filter issues by priority and attempt an upgrade.
 *
 * Data is illustrative: 31 fictional clusters, the same totals as
 * ClusterOverviewShot in FleetShots.tsx. The "Attempt upgrade" button lives on
 * the cluster's Upgrades page in the console; here it sits in the flyover's
 * Upgrade readiness card so the story fits one screen.
 */

/* ── Data ─────────────────────────────────────────────────────────────── */

// HOME_CHARTS_COLORS (home/HomeFilterOptionCard.tsx); data colors, the same
// in light and dark.
const chart = {
  green: '#17E8A0',
  blue: '#17DEE8',
  yellow: '#FFD346',
  orange: '#FD984A',
  red: '#EB5F7D',
  purple: '#747AF6',
}

const LATEST = '1.33'

type Distro = 'EKS' | 'GKE' | 'AKS' | 'k3s'

type Cluster = {
  name: string
  distro: Distro
  version: string
  /** Upgrade checks passed, out of 3 (ClusterUpgradeButton). */
  checks: number
  score: number
  healthy: boolean
  nodes: number
  pods: number
}

// name, distro, control plane version, upgrade checks, health score
const rows: [string, Distro, string, number, number][] = [
  ['prod-us-east', 'EKS', '1.33', 3, 94],
  ['prod-eu-west', 'EKS', '1.31', 3, 72],
  ['payments-prod', 'EKS', '1.32', 3, 93],
  ['staging', 'AKS', '1.33', 3, 88],
  ['edge-store-142', 'k3s', '1.30', 1, 38],
  ['data-platform', 'GKE', '1.32', 2, 58],
  ['legacy-batch', 'EKS', '1.30', 2, 46],
  ['prod-us-west', 'EKS', '1.32', 3, 89],
  ['analytics-old', 'GKE', '1.31', 2, 17],
  ['edge-store-118', 'k3s', '1.31', 3, 55],
  ['ml-training', 'GKE', '1.33', 3, 78],
  ['search-prod', 'GKE', '1.32', 3, 82],
  ['edge-store-123', 'k3s', '1.32', 1, 29],
  ['identity-prod', 'AKS', '1.32', 3, 87],
  ['ci-runners', 'EKS', '1.33', 3, 97],
  ['qa', 'AKS', '1.32', 2, 62],
  ['edge-store-107', 'k3s', '1.32', 2, 66],
  ['staging-us', 'EKS', '1.32', 3, 76],
  ['prod-ap-south', 'EKS', '1.33', 3, 90],
  ['edge-store-131', 'k3s', '1.32', 3, 70],
  ['kafka-prod', 'EKS', '1.32', 3, 79],
  ['dev-sandbox', 'GKE', '1.33', 3, 91],
  ['staging-eu', 'EKS', '1.33', 3, 83],
  ['edge-store-101', 'k3s', '1.32', 3, 81],
  ['preview-envs', 'AKS', '1.33', 3, 92],
  ['prod-eu-central', 'EKS', '1.32', 3, 95],
  ['observability', 'EKS', '1.33', 3, 86],
  ['edge-store-115', 'k3s', '1.32', 3, 84],
  ['platform-tools', 'GKE', '1.32', 3, 88],
  ['vault-prod', 'EKS', '1.32', 3, 96],
  ['mgmt', 'EKS', '1.32', 3, 98],
]

const clusters: Cluster[] = rows.map(
  ([name, distro, version, checks, score], i) => {
    const nodes = distro === 'k3s' ? 1 + (i % 3) : 4 + ((i * 7) % 26)
    return {
      name,
      distro,
      version,
      checks,
      score,
      healthy: score >= 20 && name !== 'edge-store-142',
      nodes,
      pods: nodes * 14 + ((i * 13) % 40),
    }
  }
)

const minor = (v: string) => Number(v.split('.')[1])
const target = (c: Cluster) =>
  minor(c.version) < minor(LATEST) - 1 ? `1.${minor(c.version) + 1}` : c.version

/* ── Filters (ClusterHealthScoresHeatmap, ClusterUpgradesChart) ──────── */

const healthFilters = ['>80', '61 - 80', '41 - 60', '20 - 40', '<20'] as const
type HealthFilter = (typeof healthFilters)[number] | 'All'

const healthColor: Record<Exclude<HealthFilter, 'All'>, string> = {
  '>80': chart.green,
  '61 - 80': chart.blue,
  '41 - 60': chart.yellow,
  '20 - 40': chart.orange,
  '<20': chart.red,
}

const healthBucket = (score: number): Exclude<HealthFilter, 'All'> =>
  score > 80
    ? '>80'
    : score > 60
      ? '61 - 80'
      : score > 40
        ? '41 - 60'
        : score >= 20
          ? '20 - 40'
          : '<20'

const upgradeFilters = [
  'Upgradeable',
  'Not upgradeable',
  'Latest',
  'Compliant',
  'Non-compliant',
] as const
type UpgradeFilter = (typeof upgradeFilters)[number] | 'All'

const upgradeColor: Record<Exclude<UpgradeFilter, 'All'>, string> = {
  Upgradeable: chart.green,
  'Not upgradeable': chart.red,
  Latest: chart.blue,
  Compliant: chart.purple,
  'Non-compliant': chart.yellow,
}

const compliance = (c: Cluster) =>
  c.version === LATEST
    ? 'Latest'
    : minor(c.version) === minor(LATEST) - 1
      ? 'Compliant'
      : 'Non-compliant'

const inUpgradeFilter = (c: Cluster, f: UpgradeFilter) =>
  f === 'All' ||
  (f === 'Upgradeable' && c.checks === 3) ||
  (f === 'Not upgradeable' && c.checks < 3) ||
  f === compliance(c)

const healthCounts = Object.fromEntries(
  healthFilters.map((f) => [
    f,
    clusters.filter((c) => healthBucket(c.score) === f).length,
  ])
) as Record<Exclude<HealthFilter, 'All'>, number>

const upgradeCounts = Object.fromEntries(
  upgradeFilters.map((f) => [
    f,
    clusters.filter((c) => inUpgradeFilter(c, f)).length,
  ])
) as Record<Exclude<UpgradeFilter, 'All'>, number>

/* ── State and script ─────────────────────────────────────────────────── */

type Priority = 'Critical' | 'High' | 'Medium' | 'Low'
type FlyTab = 'overview' | 'health'
type Run = 'running' | 'done'

type HomeState = {
  health: HealthFilter
  upgrade: UpgradeFilter
  open: string | null
  tab: FlyTab
  priority: Priority | 'All'
  runs: Record<string, Run>
}

const initial: HomeState = {
  health: 'All',
  upgrade: 'All',
  open: null,
  tab: 'overview',
  priority: 'All',
  runs: {},
}

const STORY = 'prod-eu-west'

const script: DemoStep<HomeState>[] = [
  { ms: 2600 },
  { ms: 900, target: 'upgrade-Non-compliant' },
  {
    ms: 2400,
    target: 'upgrade-Non-compliant',
    press: true,
    apply: (s) => ({ ...s, upgrade: 'Non-compliant', health: 'All' }),
  },
  { ms: 900, target: `row-${STORY}` },
  {
    ms: 2800,
    target: `row-${STORY}`,
    press: true,
    apply: (s) => ({ ...s, open: STORY, tab: 'overview' }),
  },
  { ms: 900, target: 'attempt-upgrade' },
  {
    ms: 2600,
    target: 'attempt-upgrade',
    press: true,
    apply: (s) => ({ ...s, runs: { ...s.runs, [STORY]: 'running' } }),
  },
  {
    ms: 3800,
    apply: (s) => ({ ...s, runs: { ...s.runs, [STORY]: 'done' } }),
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function HomeDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const { s, act, setS, width } = demo

  const full = width >= 960
  const mid = width >= 640
  const bodyW = width - (mid ? 48 : 0)
  const flyW = Math.min(640, bodyW)

  const visible = clusters.filter(
    (c) =>
      (s.health === 'All' || healthBucket(c.score) === s.health) &&
      inUpgradeFilter(c, s.upgrade)
  )
  const heatmap = clusters.filter(
    (c) => s.health === 'All' || healthBucket(c.score) === s.health
  )
  const opened = clusters.find((c) => c.name === s.open) ?? null

  // Only one filter at a time, as on the console home.
  const pickHealth = (f: HealthFilter) =>
    act((p) => ({ ...p, health: p.health === f ? 'All' : f, upgrade: 'All' }))
  const pickUpgrade = (f: UpgradeFilter) =>
    act((p) => ({ ...p, upgrade: p.upgrade === f ? 'All' : f, health: 'All' }))
  const openCluster = (name: string, tab: FlyTab = 'overview') =>
    act((p) => ({ ...p, open: name, tab, priority: 'All' }))
  const attempt = (name: string) =>
    act((p) => ({ ...p, runs: { ...p.runs, [name]: 'running' } }))

  // Once a visitor has taken over, upgrades in flight still finish, whether
  // the script or the visitor started them.
  useEffect(() => {
    if (demo.auto) return
    const running = Object.keys(s.runs).filter((n) => s.runs[n] === 'running')
    if (running.length === 0) return
    const timer = setTimeout(
      () =>
        setS((p) => ({
          ...p,
          runs: {
            ...p.runs,
            ...Object.fromEntries(running.map((n) => [n, 'done' as const])),
          },
        })),
      2400
    )
    return () => clearTimeout(timer)
  }, [demo.auto, s.runs, setS])

  const chartH = full ? 150 : 104
  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive console home demo"
      section="home"
      crumbs={['home']}
      height={600}
      className={className}
    >
      <div className="relative flex min-w-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
          {/* Charts */}
          <div
            className={cn(
              'flex shrink-0 border-b',
              ui.line,
              ui.fill,
              mid ? 'flex-row' : 'flex-col'
            )}
          >
            <ChartPanel
              title="Health scores"
              divider={mid}
            >
              <div className="flex min-w-0 flex-col gap-2.5">
                <Heatmap
                  items={heatmap}
                  height={chartH}
                  selected={s.open}
                  onOpen={(name) => openCluster(name)}
                />
                <HeatmapLegend
                  selected={s.health}
                  onPick={(f) => pickHealth(f)}
                />
              </div>
            </ChartPanel>
            <ChartPanel title="Upgrades">
              <div
                className={cn(
                  'flex min-w-0 gap-3',
                  full ? 'flex-col' : 'flex-row items-center'
                )}
              >
                <UpgradesChart
                  size={chartH}
                  selected={s.upgrade}
                  onPick={(f) => pickUpgrade(f)}
                />
                <FilterCards
                  row={full}
                  options={upgradeFilters.map((f) => ({
                    id: f,
                    label: f,
                    value: upgradeCounts[f],
                    color: upgradeColor[f],
                  }))}
                  selected={s.upgrade}
                  prefix="upgrade"
                  onPick={(f) => pickUpgrade(f as UpgradeFilter)}
                />
              </div>
            </ChartPanel>
          </div>

          {/* Clusters table */}
          <div className={cn('p-3', mid && 'p-4')}>
            <ClustersTable
              items={visible}
              layout={full ? 'full' : mid ? 'mid' : 'narrow'}
              runs={s.runs}
              selected={s.open}
              onOpen={openCluster}
            />
          </div>
        </div>

        <AnimatePresence>
          {opened && (
            <>
              <motion.button
                key="scrim"
                type="button"
                aria-label="Close cluster details"
                onClick={() => act((p) => ({ ...p, open: null }))}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 z-10 bg-(--s-stage)/55"
              />
              <motion.div
                key="flyover"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 24 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                style={{ width: flyW }}
                className={cn(
                  'absolute top-0 right-0 bottom-0 z-10 flex max-w-full flex-col border-l bg-(--s-card)',
                  ui.line
                )}
              >
                <Flyover
                  cluster={opened}
                  wide={flyW >= 560}
                  s={s}
                  onClose={() => act((p) => ({ ...p, open: null }))}
                  onTab={(tab) => act((p) => ({ ...p, tab }))}
                  onPriority={(priority) => act((p) => ({ ...p, priority }))}
                  onAttempt={() => attempt(opened.name)}
                />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </ConsoleWindow>
  )
}

/* ── Chart panels ────────────────────────────────────────────────────── */

function ChartPanel({
  title,
  divider,
  children,
}: React.PropsWithChildren<{ title: string; divider?: boolean }>) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-2 px-4 pt-3 pb-4',
        divider && cn('border-r', ui.line)
      )}
    >
      <h3 className="m-0 text-[13px] font-semibold">{title}</h3>
      {children}
    </section>
  )
}

type Option = { id: string; label: string; value: number; color: string }

/** HomeFilterOptionCard: a swatch, the count and its label; click to filter. */
function FilterCards({
  row,
  options,
  selected,
  prefix,
  onPick,
}: {
  row: boolean
  options: Option[]
  selected: string
  prefix: string
  onPick: (id: string) => void
}) {
  return (
    <div
      className={cn(
        'flex min-w-0',
        row ? 'flex-row gap-1.5' : 'w-[156px] shrink-0 flex-col gap-0.5'
      )}
    >
      {options.map((o) => {
        const on = selected === o.id
        const swatch = (
          <span
            className={cn('size-3 shrink-0', radius.chip)}
            style={{ backgroundColor: o.color }}
          />
        )
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            data-demo={`${prefix}-${o.id}`}
            title={o.label}
            onClick={() => onPick(o.id)}
            className={cn(
              'flex min-w-0 border text-left transition-colors hover:bg-(--s-fill2)',
              radius.inner,
              on
                ? 'border-(--s-action-line) bg-(--s-action-bg)'
                : 'border-transparent',
              row
                ? cn('flex-1 flex-col gap-0.5 px-1.5 py-1.5', !on && ui.line)
                : 'items-center gap-2 px-1.5 py-[3px]'
            )}
          >
            {row ? (
              <>
                <span className="flex items-center gap-2">
                  {swatch}
                  <span className="text-[13px] font-semibold tabular-nums">
                    {o.value}
                  </span>
                </span>
                <span
                  className={cn(
                    'block truncate text-[11px] whitespace-nowrap',
                    ui.xlight
                  )}
                >
                  {o.label}
                </span>
              </>
            ) : (
              <>
                {swatch}
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-[12px] whitespace-nowrap',
                    ui.light
                  )}
                >
                  {o.label}
                </span>
                <span className="text-[12px] font-semibold tabular-nums">
                  {o.value}
                </span>
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ── Health scores heatmap ─────────────────────────────────────────────
   The console's nivo treemap: one rectangle split into flush tiles with
   hairline dividers, worse scores getting more room, and a legend row
   under it. Laid out squarified so tiles stay close to square. */

/** Added to every tile's weight; higher evens out tile sizes. */
const HEALTHY_FLOOR = 22

type Tile = { id: string; x: number; y: number; w: number; h: number }

function squarify(
  items: { id: string; v: number }[],
  box: Omit<Tile, 'id'>
): Tile[] {
  const out: Tile[] = []
  const total = items.reduce((sum, i) => sum + i.v, 0)
  if (!total) return out
  const scale = (box.w * box.h) / total
  let rest = items.map((i) => ({ id: i.id, a: i.v * scale }))
  let { x, y, w, h } = box
  const worst = (row: { a: number }[], side: number) => {
    const sum = row.reduce((t, r) => t + r.a, 0)
    const max = Math.max(...row.map((r) => r.a))
    const min = Math.min(...row.map((r) => r.a))
    return Math.max(
      (side * side * max) / (sum * sum),
      (sum * sum) / (side * side * min)
    )
  }
  while (rest.length) {
    const side = Math.min(w, h)
    let row = [rest[0]]
    let k = 1
    while (
      k < rest.length &&
      worst([...row, rest[k]], side) <= worst(row, side)
    ) {
      row = [...row, rest[k]]
      k++
    }
    rest = rest.slice(k)
    const sum = row.reduce((t, r) => t + r.a, 0)
    if (w >= h) {
      // A column on the left.
      const cw = rest.length ? sum / h : w
      row.reduce((cy, r) => {
        const rh = (r.a / sum) * h
        out.push({ id: r.id, x, y: cy, w: cw, h: rh })
        return cy + rh
      }, y)
      x += cw
      w -= cw
    } else {
      // A row along the top.
      const rh = rest.length ? sum / w : h
      row.reduce((cx, r) => {
        const rw = (r.a / sum) * w
        out.push({ id: r.id, x: cx, y, w: rw, h: rh })
        return cx + rw
      }, x)
      y += rh
      h -= rh
    }
  }
  return out
}

function Heatmap({
  items,
  height,
  selected,
  onOpen,
}: {
  items: Cluster[]
  height: number
  selected: string | null
  onOpen: (name: string) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const sorted = items
    // Worse scores get more room, as in the console, with a floor so
    // healthy clusters stay readable tiles rather than slivers.
    .map((c) => ({ id: c.name, v: 101 - c.score + HEALTHY_FLOOR }))
    .toSorted((a, b) => b.v - a.v)
  const tiles = width
    ? squarify(sorted, { x: 0, y: 0, w: width, h: height })
    : []
  const byName = new Map(items.map((c) => [c.name, c]))

  return (
    <div
      ref={ref}
      className={cn('relative w-full min-w-0 overflow-hidden', radius.inner)}
      style={{ height }}
    >
      {tiles.map((t) => {
        const c = byName.get(t.id)!
        const long = Math.max(t.w, t.h)
        const short = Math.min(t.w, t.h)
        const vertical = t.h > t.w
        const labeled = short >= 16 && long >= c.name.length * 6 + 12
        return (
          <button
            key={t.id}
            type="button"
            title={`${c.name}: ${c.score}`}
            aria-label={`${c.name}, health score ${c.score}`}
            onClick={() => onOpen(c.name)}
            className={cn(
              'absolute flex items-center justify-center overflow-hidden transition-[filter] hover:brightness-110',
              selected === c.name &&
                'z-1 outline-2 -outline-offset-2 outline-(--s-text)'
            )}
            style={{
              left: t.x,
              top: t.y,
              width: t.w,
              height: t.h,
              backgroundColor: healthColor[healthBucket(c.score)],
              boxShadow: 'inset 0 0 0 0.5px rgb(14 16 21 / 0.55)',
              color: 'rgb(14 16 21 / 0.8)',
            }}
          >
            {labeled && (
              <span
                className="truncate px-1 text-[10px] leading-none whitespace-nowrap"
                style={
                  vertical
                    ? {
                        writingMode: 'vertical-rl',
                        transform: 'rotate(180deg)',
                        maxHeight: t.h,
                      }
                    : { maxWidth: t.w }
                }
              >
                {c.name}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** The treemap's legend: a swatch per score band; click one to filter. */
function HeatmapLegend({
  selected,
  onPick,
}: {
  selected: HealthFilter
  onPick: (f: HealthFilter) => void
}) {
  return (
    <div className="flex min-w-0 flex-wrap gap-x-3 gap-y-1">
      {healthFilters.map((f) => {
        const on = selected === f
        return (
          <button
            key={f}
            type="button"
            aria-pressed={on}
            data-demo={`health-${f}`}
            title={`${f} score (${healthCounts[f]})`}
            onClick={() => onPick(f)}
            className={cn(
              'flex items-center gap-1.5 text-[11px] tabular-nums transition-opacity',
              selected !== 'All' && !on ? 'opacity-45' : '',
              ui.light
            )}
          >
            <span
              className="size-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: healthColor[f] }}
            />
            {f}
          </button>
        )
      })}
    </div>
  )
}

/* ── Upgrades chart ──────────────────────────────────────────────────── */

const CX = 60
const GAP = 2.2 // gap between segments, in viewBox units, same on every ring

function sector(r0: number, r1: number, a0: number, a1: number) {
  // Offset each edge by half the gap at its own radius so the gap keeps
  // a constant width from the inner edge to the outer one.
  const at = (r: number, a: number) =>
    `${(CX + r * Math.cos(a)).toFixed(3)} ${(CX + r * Math.sin(a)).toFixed(3)}`
  const o0 = a0 + GAP / 2 / r1
  const o1 = a1 - GAP / 2 / r1
  const i0 = a0 + GAP / 2 / r0
  const i1 = a1 - GAP / 2 / r0
  const large = a1 - a0 > Math.PI ? 1 : 0
  return [
    `M ${at(r1, o0)}`,
    `A ${r1} ${r1} 0 ${large} 1 ${at(r1, o1)}`,
    `L ${at(r0, i1)}`,
    `A ${r0} ${r0} 0 ${large} 0 ${at(r0, i0)}`,
    'Z',
  ].join(' ')
}

function UpgradesChart({
  size,
  selected,
  onPick,
}: {
  size: number
  selected: UpgradeFilter
  onPick: (f: UpgradeFilter) => void
}) {
  const total = clusters.length
  const rings: { r0: number; r1: number; series: UpgradeFilter[] }[] = [
    { r0: 46, r1: 57, series: ['Upgradeable', 'Not upgradeable'] },
    { r0: 31, r1: 42, series: ['Latest', 'Compliant', 'Non-compliant'] },
  ]
  return (
    <div
      className="relative mx-auto shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 120 120"
        className="size-full"
        aria-hidden="true"
      >
        {rings.map(({ r0, r1, series }) => {
          let start = -Math.PI / 2
          return series.map((f) => {
            const key = f as Exclude<UpgradeFilter, 'All'>
            const value = upgradeCounts[key]
            const a0 = start
            const a1 = start + (value / total) * Math.PI * 2
            start = a1
            if (!value) return null
            return (
              <path
                key={f}
                d={sector(r0, r1, a0, a1)}
                fill={upgradeColor[key]}
                opacity={selected === 'All' || selected === f ? 1 : 0.35}
                className="cursor-pointer transition-opacity duration-300"
                onClick={() => onPick(f)}
              />
            )
          })
        })}
      </svg>
      <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'leading-none font-semibold tabular-nums',
            size > 120 ? 'text-[20px]' : 'text-[15px]'
          )}
        >
          {total}
        </span>
        <span className={cn('mt-0.5 text-[10px]', ui.xlight)}>Clusters</span>
      </span>
    </div>
  )
}

/* ── Clusters table ───────────────────────────────────────────────────── */

const scoreTone = (score: number) =>
  score > 60 ? 'success' : score > 40 ? 'warning' : 'danger'

const checksTone = (checks: number) =>
  checks === 3 ? 'success' : checks === 2 ? 'warning' : 'danger'

function ScoreChip({ score }: { score: number }) {
  return (
    <Chip
      tone={scoreTone(score)}
      className="w-[36px] justify-center tabular-nums"
    >
      {score}
    </Chip>
  )
}

function UpgradeChip({ checks }: { checks: number }) {
  return (
    <Chip
      tone={checksTone(checks)}
      className="w-[52px] justify-center tabular-nums"
    >
      {checks === 3 ? (
        <CheckRoundedIcon size={10} />
      ) : (
        <WarningIcon className="size-2.5" />
      )}
      {checks}/3
    </Chip>
  )
}

function ProviderTile({ size = 22 }: { size?: number }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center border',
        radius.inner,
        ui.line,
        ui.fillTwo
      )}
      style={{ width: size, height: size }}
    >
      <KubernetesAltIcon size={Math.round(size * 0.55)} />
    </span>
  )
}

type TableLayout = 'full' | 'mid' | 'narrow'

const col = {
  agent: 'w-[78px]',
  provider: 'w-[64px]',
  version: 'w-[132px]',
  size: 'w-[96px]',
  health: 'w-[44px]',
  upgrade: 'w-[84px]',
  caret: 'w-[14px]',
}

function ClustersTable({
  items,
  layout,
  runs,
  selected,
  onOpen,
}: {
  items: Cluster[]
  layout: TableLayout
  runs: Record<string, Run>
  selected: string | null
  onOpen: (name: string, tab?: FlyTab) => void
}) {
  const full = layout === 'full'
  const narrow = layout === 'narrow'
  return (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      <div
        className={cn(
          'flex items-center gap-3 border-b px-3 py-2 text-[11px] font-semibold',
          ui.line,
          ui.fill,
          ui.xlight
        )}
      >
        <span className="min-w-0 flex-1">Cluster</span>
        {full && <span className={cn('shrink-0', col.agent)}>Agent</span>}
        {full && <span className={cn('shrink-0', col.provider)}>Provider</span>}
        {!narrow && (
          <span className={cn('shrink-0', col.version)}>Version</span>
        )}
        {full && <span className={cn('shrink-0', col.size)}>Cluster Size</span>}
        <span className={cn('shrink-0 text-center', col.health)}>Health</span>
        <span
          className={cn(
            'shrink-0',
            narrow ? 'w-[52px] text-center' : col.upgrade
          )}
        >
          {narrow ? 'Upgrade' : 'Upgradeable'}
        </span>
        {!narrow && <span className={cn('shrink-0', col.caret)} />}
      </div>
      {items.length === 0 ? (
        <div className={cn('px-3 py-8 text-center text-[12px]', ui.xlight)}>
          No clusters found - try adjusting your filters.
        </div>
      ) : (
        <ul className="m-0 flex list-none flex-col p-0">
          {items.map((c) => {
            const run = runs[c.name]
            return (
              <li
                key={c.name}
                className={cn(
                  'flex items-center gap-3 border-b px-3 py-2 transition-colors last:border-b-0 hover:bg-(--s-fill)',
                  ui.line,
                  selected === c.name && ui.fillTwo
                )}
              >
                <button
                  type="button"
                  data-demo={`row-${c.name}`}
                  onClick={() => onOpen(c.name)}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate font-semibold">{c.name}</span>
                      {run === 'running' && <Spinner />}
                    </span>
                    <span
                      className={cn(
                        'truncate text-[12px] whitespace-nowrap',
                        ui.xlight
                      )}
                    >
                      {narrow
                        ? `${c.distro}, v${c.version}`
                        : `handle: ${c.name}`}
                    </span>
                  </span>
                </button>
                {full && (
                  <span className={cn('shrink-0', col.agent)}>
                    <Chip
                      tone={c.healthy ? 'success' : 'danger'}
                      className="w-full justify-center"
                    >
                      {c.healthy ? 'Healthy' : 'Unhealthy'}
                    </Chip>
                  </span>
                )}
                {full && (
                  <span
                    className={cn(
                      'flex shrink-0 items-center gap-1.5 text-[12px]',
                      col.provider
                    )}
                  >
                    <ProviderTile size={20} />
                    {c.distro}
                  </span>
                )}
                {!narrow && (
                  <span
                    className={cn(
                      'flex shrink-0 flex-col text-[12px] leading-snug tabular-nums',
                      col.version
                    )}
                  >
                    <span className="truncate">
                      Control Plane: v{c.version}
                    </span>
                    <span
                      className={cn(
                        'truncate',
                        target(c) === c.version ? ui.xlight : 'text-(--s-text)'
                      )}
                    >
                      Target: v{target(c)}
                    </span>
                  </span>
                )}
                {full && (
                  <span className={cn('flex shrink-0 gap-1', col.size)}>
                    <Chip className="px-1.5 tabular-nums">
                      <NodeIcon />
                      {c.nodes}
                      <span className="sr-only">nodes</span>
                    </Chip>
                    <Chip className="px-1.5 tabular-nums">
                      <PodIcon />
                      {c.pods}
                      <span className="sr-only">pods</span>
                    </Chip>
                  </span>
                )}
                <button
                  type="button"
                  aria-label={`Health score of ${c.name}`}
                  onClick={() => onOpen(c.name, 'health')}
                  className={cn('flex shrink-0 justify-center', col.health)}
                >
                  <ScoreChip score={c.score} />
                </button>
                <span
                  className={cn(
                    'flex shrink-0',
                    narrow ? 'w-[52px]' : col.upgrade
                  )}
                >
                  <UpgradeChip checks={c.checks} />
                </span>
                {!narrow && (
                  <button
                    type="button"
                    aria-label={`View ${c.name} details`}
                    onClick={() => onOpen(c.name)}
                    className={cn('flex shrink-0', col.caret, ui.xlight)}
                  >
                    <DropdownArrowIcon
                      size={12}
                      className="-rotate-90"
                    />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

/* ── Cluster info flyover ────────────────────────────────────────────── */

type Issue = { ns: string; name: string; kind: string; priority: Priority }

const issueTemplates: Issue[] = [
  {
    ns: 'payments',
    name: 'payments-api',
    kind: 'apps/Deployment',
    priority: 'High',
  },
  {
    ns: 'ingress-nginx',
    name: 'ingress-nginx-controller',
    kind: 'apps/Deployment',
    priority: 'Medium',
  },
  {
    ns: 'monitoring',
    name: 'prometheus-server',
    kind: 'apps/StatefulSet',
    priority: 'Low',
  },
]

const configIssues = (c: Cluster): Issue[] =>
  c.score > 80
    ? []
    : c.score > 60
      ? issueTemplates
      : [
          {
            ns: 'kube-system',
            name: 'coredns',
            kind: 'apps/Deployment',
            priority: 'Critical',
          },
          ...issueTemplates,
        ]

const nodeIssues = (c: Cluster) =>
  c.score > 80
    ? []
    : [
        {
          name:
            c.distro === 'k3s'
              ? `${c.name}-node-1`
              : 'ip-10-0-41-7.eu-west-1.compute.internal',
          pending: c.score > 60 ? 3 : 9,
        },
      ]

const priorityTone: Record<Priority, 'danger' | 'warning' | 'neutral'> = {
  Critical: 'danger',
  High: 'danger',
  Medium: 'warning',
  Low: 'neutral',
}

function Flyover({
  cluster: c,
  wide,
  s,
  onClose,
  onTab,
  onPriority,
  onAttempt,
}: {
  cluster: Cluster
  wide: boolean
  s: HomeState
  onClose: () => void
  onTab: (tab: FlyTab) => void
  onPriority: (p: Priority | 'All') => void
  onAttempt: () => void
}) {
  return (
    <>
      <div
        className={cn(
          'flex h-12 shrink-0 items-center gap-2 border-b px-4',
          ui.line
        )}
      >
        <ProviderTile />
        <span className="min-w-0 flex-1 truncate font-semibold">{c.name}</span>
        {wide && (
          <span
            aria-hidden="true"
            className={cn(
              'flex shrink-0 gap-3 text-[12px] font-semibold',
              ui.light
            )}
          >
            <span>View in K8s Dashboard</span>
            <span>View in CD</span>
          </span>
        )}
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={cn(
            'flex size-7 shrink-0 items-center justify-center hover:bg-(--s-fill2)',
            radius.inner,
            ui.light
          )}
        >
          <CloseIcon size={12} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div
          role="tablist"
          className={cn(
            'flex w-fit shrink-0 border p-0.5',
            radius.card,
            ui.line,
            ui.fill
          )}
        >
          {(
            [
              ['overview', 'Overview'],
              ['health', 'Health score'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={s.tab === id}
              data-demo={`tab-${id}`}
              onClick={() => onTab(id)}
              className={cn(
                'px-3 py-1 text-[12px] font-semibold whitespace-nowrap transition-colors',
                radius.inner,
                s.tab === id ? cn(ui.fillTwo, 'text-(--s-text)') : ui.xlight
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {s.tab === 'overview' ? (
          <Overview
            c={c}
            wide={wide}
            run={s.runs[c.name]}
            onHealth={() => onTab('health')}
            onAttempt={onAttempt}
          />
        ) : (
          <HealthTab
            c={c}
            priority={s.priority}
            onPriority={onPriority}
          />
        )}
      </div>
    </>
  )
}

function Prop({
  heading,
  children,
}: React.PropsWithChildren<{ heading: string }>) {
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <span className={cn('text-[11px] whitespace-nowrap', ui.xlight)}>
        {heading}
      </span>
      <span className="flex min-w-0 items-center gap-1.5 text-[12px]">
        {children}
      </span>
    </span>
  )
}

type EntryStatus = 'success' | 'warning' | 'pending'

function Overview({
  c,
  wide,
  run,
  onHealth,
  onAttempt,
}: {
  c: Cluster
  wide: boolean
  run?: Run
  onHealth: () => void
  onAttempt: () => void
}) {
  const nodes = nodeIssues(c)
  const config = configIssues(c)
  const healthEntries: { label: string; status: EntryStatus }[] = [
    {
      label: 'Configuration issues',
      status: config.length ? 'warning' : 'success',
    },
    {
      label: 'Infrastructure issues',
      status: nodes.length ? 'warning' : 'success',
    },
  ]
  const upgradeEntries: { label: string; status: EntryStatus }[] = [
    {
      label: 'Pre-flight checklist',
      status: c.checks === 3 ? 'success' : 'warning',
    },
    {
      label: 'API deprecations',
      status: c.checks >= 2 ? 'success' : 'warning',
    },
    {
      label: 'Add-on compatibilities',
      status: c.checks >= 1 ? 'success' : 'warning',
    },
    { label: 'Deprecated custom resources (optional)', status: 'pending' },
  ]

  return (
    <>
      <div
        className={cn(
          'grid shrink-0 gap-3 border px-4 py-3',
          radius.card,
          ui.line,
          wide ? 'grid-cols-4' : 'grid-cols-2'
        )}
      >
        <Prop heading="Current K8s version">v{c.version}</Prop>
        {wide && (
          <Prop heading="Cloud">
            <ProviderTile size={18} />
            {c.distro}
          </Prop>
        )}
        {wide && (
          <Prop heading="Last pinged">
            <span className="truncate">
              {c.healthy ? '1 minute ago' : '2 hours ago'}
            </span>
          </Prop>
        )}
        <Prop heading="Agent health">
          <Chip tone={c.healthy ? 'success' : 'danger'}>
            {c.healthy ? 'Healthy' : 'Unhealthy'}
          </Chip>
        </Prop>
      </div>
      <div
        className={cn('flex shrink-0 gap-3', wide ? 'flex-row' : 'flex-col')}
      >
        <OverviewCard
          title="Cluster health score"
          subtitle={
            wide
              ? 'Determine your cluster’s health score by its configuration and infrastructure.'
              : undefined
          }
          metric={<ScoreChip score={c.score} />}
        >
          {healthEntries.map((e) => (
            <Entry
              key={e.label}
              {...e}
              onClick={onHealth}
            />
          ))}
        </OverviewCard>
        <OverviewCard
          title="Upgrade readiness"
          subtitle={
            wide
              ? 'Determine the upgrade readiness of your cluster at a glance.'
              : undefined
          }
          metric={<UpgradeChip checks={c.checks} />}
        >
          {upgradeEntries.map((e) => (
            <Entry
              key={e.label}
              {...e}
            />
          ))}
          {c.version !== LATEST && (
            <div className="mt-1.5 flex justify-end">
              <AnimatePresence
                mode="wait"
                initial={false}
              >
                <motion.span
                  key={run ?? 'none'}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  data-demo="attempt-upgrade"
                  className="flex"
                >
                  {run === 'done' ? (
                    <Chip className="px-2.5 py-1 text-[12px]">
                      <PrOpenIcon size={12} />
                      Review upgrade plan
                    </Chip>
                  ) : run === 'running' ? (
                    <span
                      className={cn(
                        'flex items-center gap-2 border px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap',
                        radius.inner,
                        ui.line,
                        ui.fillTwo
                      )}
                    >
                      <Spinner />
                      View upgrade progress
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onAttempt}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold whitespace-nowrap transition-colors',
                        radius.inner,
                        actionButton
                      )}
                    >
                      <AiSparkleOutlineIcon size={12} />
                      Attempt upgrade
                    </button>
                  )}
                </motion.span>
              </AnimatePresence>
            </div>
          )}
        </OverviewCard>
      </div>
    </>
  )
}

function OverviewCard({
  title,
  subtitle,
  metric,
  children,
}: React.PropsWithChildren<{
  title: string
  subtitle?: string
  metric: React.ReactNode
}>) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-2.5 border p-3',
        radius.card,
        ui.line
      )}
    >
      <div className="flex items-start gap-3">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-semibold">{title}</span>
          {subtitle && (
            <span className={cn('text-[12px] leading-snug', ui.light)}>
              {subtitle}
            </span>
          )}
        </span>
        {metric}
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  )
}

function Entry({
  label,
  status,
  onClick,
}: {
  label: string
  status: EntryStatus
  onClick?: () => void
}) {
  const body = (
    <>
      {status === 'success' ? (
        <CheckRoundedIcon
          size={14}
          className="shrink-0 text-(--s-success)"
        />
      ) : status === 'warning' ? (
        <WarningIcon className="size-3.5 text-(--s-warning-line)" />
      ) : (
        <PendingIcon />
      )}
      <span
        className={cn(
          'min-w-0 flex-1 truncate text-[12px]',
          status === 'success' ? ui.xlight : 'text-(--s-text)'
        )}
      >
        {label}
      </span>
      {status !== 'success' && (
        <ArrowRightIcon className={cn('size-3 shrink-0', ui.light)} />
      )}
    </>
  )
  const cls = cn(
    'flex min-w-0 items-center gap-2 px-2 py-1.5 text-left',
    radius.inner,
    status !== 'success' && ui.fill
  )
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(cls, 'transition-colors hover:bg-(--s-fill2)')}
    >
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  )
}

const priorities: (Priority | 'All')[] = [
  'All',
  'Critical',
  'High',
  'Medium',
  'Low',
]

function HealthTab({
  c,
  priority,
  onPriority,
}: {
  c: Cluster
  priority: Priority | 'All'
  onPriority: (p: Priority | 'All') => void
}) {
  const nodes = nodeIssues(c)
  const all = configIssues(c)
  const shown = all.filter((i) => priority === 'All' || i.priority === priority)
  return (
    <>
      <section className="flex shrink-0 flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold whitespace-nowrap">
            Infrastructure issues ({nodes.length})
          </span>
        </div>
        {nodes.length === 0 ? (
          <Empty
            text={`'${c.name}' does not have any infrastructure issues.`}
          />
        ) : (
          <div className={cn('border', radius.card, ui.line)}>
            {nodes.map((n) => (
              <div
                key={n.name}
                className="flex items-center gap-3 px-3 py-2"
              >
                <span className="font-console-mono min-w-0 flex-1 truncate text-[11px]">
                  {n.name}
                </span>
                <Chip tone="warning">Warning</Chip>
                <Chip
                  tone="warning"
                  className="w-8 justify-center tabular-nums"
                >
                  {n.pending}
                  <span className="sr-only">pending pods</span>
                </Chip>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="flex shrink-0 flex-col gap-2">
        <span className="font-semibold">
          Configuration issues ({shown.length})
        </span>
        <div className="flex flex-wrap gap-1">
          {priorities.map((p) => {
            const count = all.filter(
              (i) => p === 'All' || i.priority === p
            ).length
            return (
              <button
                key={p}
                type="button"
                aria-pressed={priority === p}
                onClick={() => onPriority(p)}
                className={cn(
                  'flex items-center gap-1.5 border-b-2 px-1.5 py-1 text-[12px] whitespace-nowrap transition-colors',
                  priority === p
                    ? 'border-(--s-action) text-(--s-text)'
                    : cn('border-transparent', ui.xlight)
                )}
              >
                {p}
                <Chip tone={p === 'All' ? 'neutral' : priorityTone[p]}>
                  {count}
                </Chip>
              </button>
            )
          })}
        </div>
        {shown.length === 0 ? (
          <Empty text={`'${c.name}' does not have any configuration issues.`} />
        ) : (
          <ul
            className={cn(
              'm-0 flex list-none flex-col border p-0',
              radius.card,
              ui.line
            )}
          >
            {shown.map((i) => (
              <li
                key={i.name}
                className={cn(
                  'flex items-center gap-3 border-b px-3 py-2 last:border-b-0',
                  ui.line
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[12px] font-semibold">
                    {i.ns} &gt; {i.name}
                  </span>
                  <span className={cn('truncate text-[12px]', ui.light)}>
                    {i.kind}
                  </span>
                </span>
                <Chip
                  tone={priorityTone[i.priority]}
                  className="w-[62px] justify-center"
                >
                  {i.priority}
                </Chip>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2 border px-3 py-5 text-center text-[12px]',
        radius.card,
        ui.line,
        ui.light
      )}
    >
      <CheckRoundedIcon
        size={20}
        className="text-(--s-success)"
      />
      {text}
    </div>
  )
}

/* ── Small icons ─────────────────────────────────────────────────────── */

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 1.75 14.75 13.5H1.25Z" />
      <path d="M8 6v3.25M8 11.25v.1" />
    </svg>
  )
}

function PendingIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('size-3.5 shrink-0', ui.light)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="2.2 2"
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
      />
    </svg>
  )
}

function ArrowRightIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
  )
}

function NodeIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-2.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
    >
      <rect
        x="1.5"
        y="1.5"
        width="9"
        height="9"
        rx="1.5"
      />
    </svg>
  )
}

function PodIcon() {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden="true"
      className="size-2.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path d="M6 1 10.5 3.5v5L6 11 1.5 8.5v-5Z" />
    </svg>
  )
}
