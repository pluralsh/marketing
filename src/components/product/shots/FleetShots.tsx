'use client'

import { animate, AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import {
  CloseIcon,
  GearTrainIcon,
  KubernetesAltIcon,
  PrOpenIcon,
  StackIcon,
  WarningShieldIcon,
} from '../consoleIcons'
import { BedrockLogo, VertexLogo } from '../integrationLogos'
import {
  AgentAvatar,
  actionButton,
  Card,
  Check,
  Chip,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'
import { ClaudeMark, OpenAIMark } from './DevboxesShots'

/*
 * Fleet and cluster health shots for the content pages: the console home's
 * Upgrades chart, the Clusters table, Gatekeeper policies and their
 * recommended action, Plural AI chat, AI provider guardrails and the
 * notifications panel. Labels follow pluralsh/console (home/clusteroverview,
 * cd/clusters, security/gatekeeper, settings/ai, notifications). Cluster,
 * service and policy names are illustrative.
 */

type ShotProps = { theme?: ShotTheme }

const fadeIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.35 },
}

function Stage({
  stageRef,
  theme,
  children,
}: React.PropsWithChildren<{
  stageRef?: React.Ref<HTMLDivElement>
  theme: ShotTheme
}>) {
  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={stageRef}
        theme={theme}
      >
        {children}
      </SnippetStage>
    </div>
  )
}

function IconTile({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo
      )}
    >
      {children}
    </span>
  )
}

/** Card header: icon, title with an optional second line, aside on the right. */
function CardHeader({
  icon,
  title,
  sub,
  aside,
}: {
  icon: React.ReactNode
  title: string
  sub?: string
  aside?: React.ReactNode
}) {
  return (
    <div className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}>
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {sub && (
          <span className={cn('block truncate text-[12px]', ui.xlight)}>
            {sub}
          </span>
        )}
      </span>
      {aside}
    </div>
  )
}

/** Card footer: status on the left, the next step on the right. */
function StatusRow({
  icon,
  status,
  strong,
  next,
  pending,
}: {
  icon: React.ReactNode
  status: string
  strong?: boolean
  next?: string
  pending?: boolean
}) {
  return (
    <div
      className={cn(
        'flex min-h-11 items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
        ui.line
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="flex shrink-0">{icon}</span>
        <span className={cn('truncate', strong ? 'font-semibold' : ui.xlight)}>
          {status}
        </span>
      </span>
      {next && (
        <span
          className={cn(
            'flex shrink-0 items-center gap-1.5 whitespace-nowrap',
            pending ? ui.xlight : 'font-semibold text-(--s-action)'
          )}
        >
          {pending && <Spinner />}
          {next}
          {!pending && <span aria-hidden="true">→</span>}
        </span>
      )}
    </div>
  )
}

/** The design system's ErrorIcon: a circle with an exclamation mark. */
function ErrorIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('size-3 shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
      />
      <path d="M8 4.75v3.75M8 11.1v.15" />
    </svg>
  )
}

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('size-3.5 shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M4 6.5a4 4 0 0 1 8 0v2.8l1.2 2.2H2.8L4 9.3z" />
      <path d="M6.5 13.2a1.6 1.6 0 0 0 3 0" />
    </svg>
  )
}

/* ------------------------------------------------------------------------ */
/* Cluster overview: the console home's Upgrades chart                       */
/* ------------------------------------------------------------------------ */

// Chart series colors from the console (HOME_CHARTS_COLORS); data colors,
// not theme tokens, so they stay the same in light and dark.
const chartColor = {
  green: '#17E8A0',
  red: '#EB5F7D',
  blue: '#17DEE8',
  purple: '#747AF6',
  yellow: '#FFD346',
}

const CLUSTER_COUNT = 31

type Segment = { label: string; value: number; color: string }

function upgradeRings(upgraded: boolean): {
  outer: Segment[]
  inner: Segment[]
} {
  return {
    outer: [
      { label: 'Upgradeable', value: 24, color: chartColor.green },
      { label: 'Not upgradeable', value: 7, color: chartColor.red },
    ],
    inner: [
      { label: 'Latest', value: upgraded ? 10 : 9, color: chartColor.blue },
      { label: 'Compliant', value: 17, color: chartColor.purple },
      {
        label: 'Non-compliant',
        value: upgraded ? 4 : 5,
        color: chartColor.yellow,
      },
    ],
  }
}

/** Tween a list of numbers toward new values (keeps the last frame if cut off). */
function useTweened(values: number[]) {
  const [current, setCurrent] = useState(values)
  const latest = useRef(values)
  const key = values.join()
  useEffect(() => {
    const from = latest.current
    const to = key.split(',').map(Number)
    const controls = animate(0, 1, {
      duration: 0.8,
      ease: [0.4, 0, 0.2, 1],
      onUpdate: (t) => {
        const next = from.map((f, i) => f + (to[i] - f) * t)
        latest.current = next
        setCurrent(next)
      },
    })
    return () => controls.stop()
  }, [key])
  return current
}

/** An arc of the ring from one fraction of the circle to another (0 = top). */
function arcPath(r: number, from: number, to: number) {
  const point = (f: number) => {
    const a = f * 2 * Math.PI
    return `${(60 + r * Math.cos(a)).toFixed(3)} ${(60 + r * Math.sin(a)).toFixed(3)}`
  }
  const large = to - from > 0.5 ? 1 : 0
  return `M ${point(from)} A ${r} ${r} 0 ${large} 1 ${point(to)}`
}

/**
 * One ring of the radial bar chart, segments in order around the circle.
 * Each segment is its own arc with the same gap after it, so the ring stays
 * even while values change.
 */
function Ring({ r, segments }: { r: number; segments: Segment[] }) {
  const gap = 0.014 // of the circle
  const values = useTweened(segments.map((s) => s.value))
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1
  const starts = values.map((_, i) =>
    values.slice(0, i).reduce((sum, v) => sum + v / total, 0)
  )
  return (
    <>
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke="var(--s-fill2)"
        strokeWidth="9"
      />
      {segments.map((segment, i) => {
        const from = starts[i]
        const span = values[i] / total
        if (span <= gap) return null
        return (
          <path
            key={segment.label}
            d={arcPath(r, from, from + span - gap)}
            fill="none"
            stroke={segment.color}
            strokeWidth="9"
          />
        )
      })}
    </>
  )
}

/**
 * Cluster overview: every cluster's upgrade state in one chart, as on the
 * console home. A cluster finishes its upgrade and the chart updates.
 */
export function ClusterOverviewShot({ theme = 'light' }: ShotProps) {
  // 0 upgrading, 1 upgraded
  const { ref, phase } = useLoopPhase(1, { stepMs: 1600 })
  const upgraded = phase >= 1
  const { outer, inner } = upgradeRings(upgraded)

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card className="@container">
        <CardHeader
          icon={
            <IconTile>
              <KubernetesAltIcon size={14} />
            </IconTile>
          }
          title="Upgrades"
          aside={<Chip>All clusters</Chip>}
        />
        <div className="flex flex-col items-center gap-4 px-4 py-4 @[360px]:flex-row @[360px]:gap-6">
          <div className="relative size-[148px] shrink-0">
            <svg
              viewBox="0 0 120 120"
              className="size-full -rotate-90"
            >
              <Ring
                r={51}
                segments={outer}
              />
              <Ring
                r={38}
                segments={inner}
              />
            </svg>
            <span className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[22px] leading-none font-semibold tabular-nums">
                {CLUSTER_COUNT}
              </span>
              <span className={cn('mt-1 text-[11px]', ui.xlight)}>
                Clusters
              </span>
            </span>
          </div>
          <ul className="m-0 flex w-full min-w-0 list-none flex-col gap-2 p-0 text-[12px] @[360px]:flex-1">
            {[...outer, ...inner].map((segment) => (
              <li
                key={segment.label}
                className="flex items-center gap-2"
              >
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ backgroundColor: segment.color }}
                />
                <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
                  {segment.label}
                </span>
                <motion.span
                  key={segment.value}
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: 1 }}
                  className="font-semibold tabular-nums"
                >
                  {segment.value}
                </motion.span>
              </li>
            ))}
          </ul>
        </div>
        <StatusRow
          icon={upgraded ? <Check /> : <Spinner />}
          status={
            upgraded ? 'staging-eu on v1.33' : 'Upgrading staging-eu to v1.33'
          }
          strong={upgraded}
          next={upgraded ? 'Upgrade insights' : undefined}
        />
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Clusters table                                                            */
/* ------------------------------------------------------------------------ */

const clusterRows = [
  {
    name: 'prod-us-east',
    provider: 'EKS',
    version: 'v1.33',
    target: 'v1.33',
    healthy: true,
    score: 94,
  },
  {
    name: 'prod-eu-west',
    provider: 'GKE',
    version: 'v1.32',
    target: 'v1.33',
    healthy: true,
    score: 88,
    upgrades: true,
  },
  {
    name: 'staging',
    provider: 'AKS',
    version: 'v1.33',
    target: 'v1.33',
    healthy: true,
    score: 72,
  },
  {
    name: 'edge-store-142',
    provider: 'k3s',
    version: 'v1.31',
    target: 'v1.32',
    healthy: false,
    score: 46,
  },
]

const scoreTone = (score: number) =>
  score > 60 ? 'success' : score > 40 ? 'warning' : 'danger'

/**
 * Clusters: every cluster in one table with its control plane version,
 * agent and health score. prod-eu-west reaches its target version.
 */
export function ClustersTableShot({ theme = 'light' }: ShotProps) {
  // 0 queued, 1 upgrading, 2 on target
  const { ref, phase } = useLoopPhase(2, { stepMs: 1300 })
  const done = phase >= 2

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card className="@container">
        <CardHeader
          icon={
            <IconTile>
              <KubernetesAltIcon size={14} />
            </IconTile>
          }
          title="Clusters"
          aside={<Chip>4 clusters</Chip>}
        />
        <div
          className={cn(
            'flex items-center gap-3 border-b px-4 py-2 text-[11px] font-semibold',
            ui.line,
            ui.fill,
            ui.xlight
          )}
        >
          <span className="min-w-0 flex-1">Cluster</span>
          <span className="w-[76px] shrink-0">Version</span>
          <span className="hidden w-[78px] shrink-0 @[380px]:block">Agent</span>
          <span className="w-[42px] shrink-0 text-center">Health</span>
        </div>
        <ul className="m-0 flex list-none flex-col p-0">
          {clusterRows.map((row) => {
            const version = row.upgrades && done ? row.target : row.version
            const upgrading = row.upgrades && phase === 1
            return (
              <li
                key={row.name}
                className={cn(
                  'flex items-center gap-3 border-b px-4 py-2.5 last:border-b-0',
                  ui.line
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{row.name}</span>
                  <span className={cn('text-[12px]', ui.xlight)}>
                    {row.provider}
                  </span>
                </span>
                <span className="flex w-[76px] shrink-0 flex-col">
                  <span className="font-console-mono flex items-center gap-1.5 text-[11px]">
                    {upgrading ? (
                      <Spinner />
                    ) : row.upgrades && done ? (
                      <Check className="size-3" />
                    ) : null}
                    {version}
                  </span>
                  <span
                    className={cn(
                      'font-console-mono text-[11px] whitespace-nowrap',
                      ui.xlight
                    )}
                  >
                    Target {row.target}
                  </span>
                </span>
                <span className="hidden w-[78px] shrink-0 @[380px]:block">
                  <Chip
                    tone={row.healthy ? 'success' : 'danger'}
                    className="w-full justify-center"
                  >
                    {row.healthy ? 'Healthy' : 'Unhealthy'}
                  </Chip>
                </span>
                <Chip
                  tone={scoreTone(row.score)}
                  className="w-[42px] justify-center tabular-nums"
                >
                  {row.score}
                </Chip>
              </li>
            )
          })}
        </ul>
        <StatusRow
          icon={done ? <Check /> : <Spinner />}
          status={
            done
              ? 'prod-eu-west on target version'
              : 'Upgrading prod-eu-west to v1.33'
          }
          strong={done}
          next={done ? 'Upgrade insights' : undefined}
        />
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Policies: Gatekeeper violations across clusters                           */
/* ------------------------------------------------------------------------ */

const policies = [
  { name: 'psp-capabilities', cluster: 'prod-eu', violations: 14 },
  { name: 'require-resource-limits', cluster: 'staging-us', violations: 3 },
  {
    name: 'prohibit-role-wildcard-access',
    cluster: 'prod-us-east',
    violations: 0,
  },
  { name: 'block-latest-image-tag', cluster: 'prod-eu', violations: 0 },
]

const violationColumn = 'w-[56px] justify-center tabular-nums'

function ViolationsChip({ count }: { count: number }) {
  return (
    <Chip
      tone={count ? 'danger' : 'success'}
      className={violationColumn}
    >
      {count > 0 && <ErrorIcon />}
      {count}
    </Chip>
  )
}

/** A security overview chart (SecurityOverviewCharts): a ring and its count. */
function ChartCard({
  title,
  value,
  caption,
  segments,
}: {
  title: string
  value: number
  caption: string
  segments: Segment[]
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-2 p-3">
      <span className={cn('truncate text-[11px]', ui.xlight)}>{title}</span>
      <div className="relative mx-auto aspect-square w-full max-w-[112px]">
        <svg
          viewBox="0 0 120 120"
          aria-hidden="true"
          className="size-full -rotate-90"
        >
          <Ring
            r={51}
            segments={segments}
          />
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[18px] font-semibold tabular-nums">
            {value}
          </span>
          <span className={cn('text-[10px]', ui.xlight)}>{caption}</span>
        </span>
      </div>
    </Card>
  )
}

/**
 * Policies: Gatekeeper constraints checked on every cluster, violations
 * counted per policy. Two need attention; the next step is the fix.
 */
export function PolicyViolationsShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(policies.length, { stepMs: 650 })
  const done = phase >= policies.length
  const total = policies.reduce((sum, p) => sum + p.violations, 0)
  // Clusters found with violations so far, as the checks come in.
  const violatedClusters = new Set(
    policies
      .filter((p, i) => phase > i && p.violations > 0)
      .map((p) => p.cluster)
  ).size

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <div className="mb-3 grid grid-cols-2 gap-3">
        <ChartCard
          title="Cluster violations"
          value={violatedClusters}
          caption="With violations"
          segments={[
            {
              label: 'Without violations',
              value: CLUSTER_COUNT - violatedClusters,
              color: chartColor.green,
            },
            {
              label: 'With violations',
              value: violatedClusters,
              color: chartColor.red,
            },
          ]}
        />
        <ChartCard
          title="Constraints by enforcement"
          value={12}
          caption="Deny"
          segments={[
            { label: 'Dryrun', value: 6, color: chartColor.green },
            { label: 'Warn', value: 4, color: chartColor.yellow },
            { label: 'Deny', value: 12, color: chartColor.red },
          ]}
        />
      </div>
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <WarningShieldIcon size={14} />
            </IconTile>
          }
          title="Policies"
          sub="OPA Gatekeeper"
          aside={<Chip>All clusters</Chip>}
        />
        <div
          className={cn(
            'flex items-center gap-3 border-b px-4 py-2 text-[11px] font-semibold',
            ui.line,
            ui.fill,
            ui.xlight
          )}
        >
          <span className="min-w-0 flex-1">Policy</span>
          <span className="w-[56px] shrink-0 text-center">Violations</span>
        </div>
        <ul className="m-0 flex list-none flex-col p-0">
          {policies.map((policy, i) => (
            <li
              key={policy.name}
              className={cn(
                'flex items-center gap-3 border-b px-4 py-2.5 last:border-b-0',
                ui.line
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{policy.name}</span>
                <span className={cn('truncate text-[12px]', ui.xlight)}>
                  {policy.cluster}
                </span>
              </span>
              {phase > i ? (
                <ViolationsChip count={policy.violations} />
              ) : (
                <Chip className={violationColumn}>
                  <Spinner />
                </Chip>
              )}
            </li>
          ))}
        </ul>
        <StatusRow
          icon={
            done ? (
              <ErrorIcon className="size-3.5 text-(--s-danger)" />
            ) : (
              <Spinner />
            )
          }
          status={
            done ? `${total} violations on 2 clusters` : 'Checking policies'
          }
          strong={done}
          next={done ? 'Recommended action' : undefined}
        />
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Policy detail: recommended action                                         */
/* ------------------------------------------------------------------------ */

type Token = { text: string; tone?: 'key' | 'str' }

const fixLines: { tokens: Token[]; added?: boolean }[] = [
  { tokens: [{ text: 'securityContext:', tone: 'key' }] },
  { tokens: [{ text: '  ' }, { text: 'capabilities:', tone: 'key' }] },
  {
    tokens: [
      { text: '    ' },
      { text: 'drop:', tone: 'key' },
      { text: ' ' },
      { text: '["ALL"]', tone: 'str' },
    ],
    added: true,
  },
  {
    tokens: [
      { text: '    ' },
      { text: 'add:', tone: 'key' },
      { text: ' ' },
      { text: '["NET_BIND_SERVICE"]', tone: 'str' },
    ],
    added: true,
  },
]

const tokenTone = {
  key: 'text-(--s-action)',
  str: 'text-(--s-success)',
}

/**
 * Recommended action: a Gatekeeper policy names its fix. The change goes out
 * as a PR through GitOps and the violations clear.
 */
export function RecommendedActionShot({ theme = 'light' }: ShotProps) {
  // 0 violations, 1 PR opened and syncing, 2 compliant
  const { ref, phase } = useLoopPhase(2, { stepMs: 1500 })
  const fixed = phase >= 2

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <WarningShieldIcon size={14} />
            </IconTile>
          }
          title="psp-capabilities"
          sub="prod-eu"
          aside={<ViolationsChip count={fixed ? 0 : 14} />}
        />
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <span className="text-[12px] font-semibold">Recommended action</span>
          <p className={cn('m-0 text-[12px] leading-[1.5]', ui.light)}>
            Drop all Linux capabilities and add back only the ones the container
            needs.
          </p>
          <div className={cn('overflow-hidden border', radius.inner, ui.line)}>
            <div
              className={cn(
                'flex items-center border-b px-3 py-1.5 text-[11px] font-semibold',
                ui.line,
                ui.fill,
                ui.xlight
              )}
            >
              YAML
            </div>
            <div className="font-console-mono overflow-x-auto bg-(--s-well) py-2 text-[11px] leading-[1.7]">
              {fixLines.map(({ tokens, added }, i) => (
                <div
                  key={i}
                  className={cn(
                    'px-3 whitespace-pre transition-colors duration-500',
                    added && phase >= 1 && 'bg-(--s-success-bg)'
                  )}
                >
                  {tokens.map((token, j) => (
                    <span
                      key={j}
                      className={token.tone ? tokenTone[token.tone] : ui.light}
                    >
                      {token.text}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <StatusRow
          icon={
            fixed ? (
              <Check />
            ) : phase >= 1 ? (
              <PrOpenIcon size={13} />
            ) : (
              <ErrorIcon className="size-3.5 text-(--s-danger)" />
            )
          }
          status={
            fixed
              ? 'No violations on prod-eu'
              : phase >= 1
                ? 'PR #241 merged'
                : '14 resources affected'
          }
          strong={fixed}
          next={fixed ? 'View policy' : phase >= 1 ? 'Syncing' : 'Open fix PR'}
          pending={phase === 1}
        />
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Plural AI chat                                                            */
/* ------------------------------------------------------------------------ */

const lookups = [
  {
    icon: <KubernetesAltIcon size={12} />,
    label: 'Read pod logs',
    target: 'payments-api',
  },
  {
    icon: <StackIcon size={12} />,
    label: 'Checked Terraform state',
    target: 'rds-payments',
  },
]

/**
 * Plural AI: ask about a failing service in plain language. It reads live
 * cluster and Terraform state, then answers with the cause and the fix.
 */
export function AiChatShot({ theme = 'light' }: ShotProps) {
  // 0 asked, 1-2 lookups done, 3 answer
  const { ref, phase } = useLoopPhase(lookups.length + 1, { stepMs: 1000 })
  const answered = phase > lookups.length

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<AgentAvatar size={24} />}
          title="Plural AI"
          aside={<Chip>prod-us-east</Chip>}
        />
        <div className="flex flex-col gap-3 px-4 py-3.5">
          <div
            className={cn(
              'ml-auto max-w-[85%] border px-3 py-2 text-[12px] leading-[1.5]',
              radius.inner,
              ui.fill,
              ui.line
            )}
          >
            Why is payments-api crash looping?
          </div>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-[12px]">
            {lookups.map((lookup, i) => (
              <li
                key={lookup.label}
                className="flex items-center gap-2"
              >
                {phase > i ? <Check /> : <Spinner />}
                <span className={cn('flex shrink-0', ui.xlight)}>
                  {lookup.icon}
                </span>
                <span className={cn('shrink-0', ui.light)}>{lookup.label}</span>
                <span
                  className={cn(
                    'font-console-mono min-w-0 truncate text-[11px]',
                    ui.xlight
                  )}
                >
                  {lookup.target}
                </span>
              </li>
            ))}
          </ul>
          <Reveal
            show={answered}
            className="flex flex-col gap-2"
          >
            <p className="m-0 text-[12px] leading-[1.5]">
              The pods can&apos;t reach the database. Last night&apos;s
              Terraform run moved <Mono>rds-payments</Mono>, but the{' '}
              <Mono>DB_HOST</Mono> secret still points to the old endpoint.
            </p>
            <div
              className={cn(
                'font-console-mono overflow-x-auto border bg-(--s-well) py-2 text-[11px] leading-[1.7]',
                radius.inner,
                ui.line
              )}
            >
              <div className="px-3 whitespace-pre text-(--s-danger)">
                - DB_HOST: payments-db-v1.internal
              </div>
              <div className="px-3 whitespace-pre text-(--s-success)">
                + DB_HOST: payments-db-v2.internal
              </div>
            </div>
          </Reveal>
        </div>
        <StatusRow
          icon={answered ? <Check /> : <Spinner />}
          status={answered ? 'Answered from live state' : 'Reading live state'}
          strong={answered}
          next={answered ? 'Open PR' : undefined}
        />
      </Card>
    </Stage>
  )
}

function Mono({ children }: React.PropsWithChildren) {
  return (
    <span className="font-console-mono text-[11px] text-(--s-action)">
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------------ */
/* AI providers and guardrails                                               */
/* ------------------------------------------------------------------------ */

// Provider labels as in the console (settings/ai aiProviderToLabel).
// The console shows the Claude mark for Anthropic.
const aiProviders = [
  { label: 'Anthropic', logo: <ClaudeMark size={14} /> },
  { label: 'OpenAI', logo: <OpenAIMark size={14} /> },
  { label: 'AWS Bedrock', logo: <BedrockLogo size={14} /> },
  { label: 'Vertex AI', logo: <VertexLogo size={16} /> },
]

const guardrails = [
  'Cluster data stays in your environment',
  'RBAC applied to every answer',
  'Every request in the audit log',
  'Egress-only agent traffic',
]

/**
 * Secure AI: bring your own provider. Whichever you pick, the same
 * guardrails hold.
 */
export function SecureAiShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(aiProviders.length - 1, {
    stepMs: 1500,
  })
  const selected = phase % aiProviders.length

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <GearTrainIcon size={14} />
            </IconTile>
          }
          title="AI providers"
          aside={<Chip tone="success">Enabled</Chip>}
        />
        <div className="@container px-4 pt-3.5 text-[12px]">
          <div className="grid gap-1.5 @min-[300px]:grid-cols-2">
            {aiProviders.map((provider, i) => (
              <span
                key={provider.label}
                className={cn(
                  'flex min-h-8 min-w-0 items-center justify-between gap-2 border px-2.5 font-semibold whitespace-nowrap transition-colors duration-300',
                  radius.inner,
                  i === selected
                    ? actionButton
                    : cn(ui.fill, ui.line, ui.xlight)
                )}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="flex w-4 shrink-0 justify-center">
                    {provider.logo}
                  </span>
                  <span className="truncate">{provider.label}</span>
                </span>
                {i === selected && <Check className="text-(--s-action)" />}
              </span>
            ))}
          </div>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 px-4 py-3.5 text-[12px]">
          {guardrails.map((rule) => (
            <li
              key={rule}
              className="flex items-center gap-2"
            >
              <Check />
              <span className={cn('min-w-0', ui.light)}>{rule}</span>
            </li>
          ))}
        </ul>
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Notifications                                                             */
/* ------------------------------------------------------------------------ */

type Priority = 'High' | 'Medium' | 'Low'

const priorityTone = {
  High: 'danger',
  Medium: 'warning',
  Low: 'info',
} as const

const incoming = {
  id: 'pull',
  time: 'Just now',
  priority: 'High' as Priority,
  text: (
    <>
      <b>ImagePullBackOff</b> on <Mono>payments-api</Mono> in staging. The image
      tag may not exist, or the registry credentials expired.
    </>
  ),
}

const earlier = [
  {
    id: 'stack',
    time: 'Today, 9:41 AM',
    priority: 'Medium' as Priority,
    text: (
      <>
        Stack <Mono>rds-payments</Mono> is waiting for approval.
      </>
    ),
  },
  {
    id: 'upgrade',
    time: 'Today, 8:15 AM',
    priority: 'Low' as Priority,
    text: (
      <>
        <Mono>prod-eu-west</Mono> upgraded to Kubernetes v1.33.
      </>
    ),
  },
]

function NotificationRow({
  time,
  priority,
  unread,
  children,
}: React.PropsWithChildren<{
  time: string
  priority: Priority
  unread?: boolean
}>) {
  return (
    <div className={cn('flex flex-col gap-1.5 border-t px-4 py-3', ui.line)}>
      <div className="flex items-center justify-between gap-3 text-[11px]">
        <span className={cn('flex items-center gap-1.5', ui.xlight)}>
          {unread && (
            <span className="size-1.5 shrink-0 rounded-full bg-(--s-action)" />
          )}
          {time}
        </span>
        <Chip
          tone={priorityTone[priority]}
          className="w-[72px] justify-center"
        >
          {priority === 'High' && <ErrorIcon />}
          {priority}
        </Chip>
      </div>
      <p className="m-0 line-clamp-2 text-[12px] leading-[1.5]">{children}</p>
    </div>
  )
}

/**
 * Notifications: alerts from across the fleet land in one panel, with a
 * priority on each. A new high-priority alert arrives.
 */
export function NotificationsShot({ theme = 'light' }: ShotProps) {
  // 0 earlier only, 1 new alert arrives
  const { ref, phase } = useLoopPhase(1, { stepMs: 1400 })
  const arrived = phase >= 1

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <div className={cn('flex items-center gap-2 px-3 py-2.5')}>
          <IconTile>
            <BellIcon className={ui.xlight} />
          </IconTile>
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-[11px] font-semibold tracking-[0.08em] uppercase',
              ui.light
            )}
          >
            Notifications
          </span>
          <span
            className={cn(
              'shrink-0 border px-2 py-1 text-[11px] font-semibold whitespace-nowrap',
              radius.inner,
              ui.line,
              ui.light
            )}
          >
            Mark all as read
          </span>
          <CloseIcon
            size={12}
            className={cn('shrink-0', ui.xlight)}
          />
        </div>
        <AnimatePresence initial={false}>
          {arrived && (
            <motion.div
              key={incoming.id}
              {...fadeIn}
            >
              <NotificationRow
                time={incoming.time}
                priority={incoming.priority}
                unread
              >
                {incoming.text}
              </NotificationRow>
            </motion.div>
          )}
        </AnimatePresence>
        {earlier.map((n) => (
          <NotificationRow
            key={n.id}
            time={n.time}
            priority={n.priority}
          >
            {n.text}
          </NotificationRow>
        ))}
      </Card>
    </Stage>
  )
}

/* ------------------------------------------------------------------------ */
/* Vulnerabilities: CVEs in one image on one cluster                         */
/* ------------------------------------------------------------------------ */

type VulnSeverity = 'Critical' | 'High' | 'Medium' | 'Low'

// Console severity mapping (vulnSeverityToChipSeverity); critical has no
// separate chip tone in the shot kit, so it shares danger.
const vulnTone = {
  Critical: 'danger',
  High: 'danger',
  Medium: 'warning',
  Low: 'success',
} as const

// Illustrative IDs in the CVE format; not real advisories.
const cves: {
  id: string
  severity: VulnSeverity
  pkg: string
  installed: string
  fixed: string
}[] = [
  {
    id: 'CVE-2026-10431',
    severity: 'Critical',
    pkg: 'openssl',
    installed: '3.0.13',
    fixed: '3.0.16',
  },
  {
    id: 'CVE-2026-08817',
    severity: 'High',
    pkg: 'libcurl',
    installed: '8.5.0',
    fixed: '8.9.1',
  },
  {
    id: 'CVE-2026-07702',
    severity: 'Medium',
    pkg: 'zlib',
    installed: '1.3',
    fixed: '1.3.1',
  },
  {
    id: 'CVE-2026-05519',
    severity: 'Low',
    pkg: 'busybox',
    installed: '1.36.1',
    fixed: '1.37.0',
  },
]

/**
 * Vulnerabilities: a Trivy scan of one image on prod-us-east, each CVE with
 * its package and fixed version. The critical one gets a fix PR and drops
 * off the report.
 */
export function VulnerabilitiesShot({ theme = 'light' }: ShotProps) {
  // 0 report, 1 fix PR opened, 2 rescanned without the critical CVE
  const { ref, phase } = useLoopPhase(2, { stepMs: 1500 })
  const fixed = phase >= 2
  const rows = fixed ? cves.filter((cve) => cve.severity !== 'Critical') : cves

  return (
    <Stage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <WarningShieldIcon size={14} />
            </IconTile>
          }
          title="payments-api:2.4.1"
          sub="prod-us-east"
          aside={
            <Chip
              tone={fixed ? 'warning' : 'danger'}
              className="w-[64px] justify-center"
            >
              Grade {fixed ? 'D' : 'F'}
            </Chip>
          }
        />
        <ul className="m-0 flex list-none flex-col p-0">
          <AnimatePresence initial={false}>
            {rows.map((cve) => (
              <motion.li
                key={cve.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className={cn(
                  'flex items-center gap-3 overflow-hidden border-b px-4 py-2.5 last:border-b-0',
                  ui.line
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="font-console-mono truncate text-[11px] font-semibold">
                    {cve.id}
                  </span>
                  <span
                    className={cn(
                      'font-console-mono truncate text-[11px]',
                      ui.xlight
                    )}
                  >
                    {cve.pkg} {cve.installed} → {cve.fixed}
                  </span>
                </span>
                <Chip
                  tone={vulnTone[cve.severity]}
                  className="w-[64px] justify-center"
                >
                  {cve.severity}
                </Chip>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <StatusRow
          icon={
            fixed ? (
              <Check />
            ) : phase >= 1 ? (
              <PrOpenIcon size={13} />
            ) : (
              <ErrorIcon className="size-3.5 text-(--s-danger)" />
            )
          }
          status={
            fixed
              ? 'openssl patched on prod-us-east'
              : phase >= 1
                ? 'Fix PR #248 opened'
                : '1 critical, 1 high'
          }
          strong={fixed}
          next={fixed ? 'Fix next' : phase >= 1 ? 'Rescanning' : 'Approve fix'}
          pending={phase === 1}
        />
      </Card>
    </Stage>
  )
}
