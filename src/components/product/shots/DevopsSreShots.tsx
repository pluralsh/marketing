'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { KubernetesAltIcon, PrOpenIcon } from '../consoleIcons'
import {
  actionButton,
  Card,
  Check,
  Chip,
  Connector,
  doneButton,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the DevOps & SRE solution page: upgrade insights across
 * accounts, a ClusterDrain spec, a dev → staging → prod rollout. The
 * Workbenches row reuses PrApprovalSnippet. Built on the shot kit; see
 * docs/product-shots.md. Cluster names, accounts and regions are the page's
 * own illustrative data, not the Workbenches demo.
 */

type ShotProps = { theme?: ShotTheme }

/**
 * Card footer: current status on the left, the next step on the right
 * (spinner while it runs, action color and an arrow once it's ready).
 * Same pattern as StatusRow in AgentFlowPanels.
 */
function StatusRow({
  icon,
  status,
  strong,
  next,
  pending,
}: {
  icon?: React.ReactNode
  status: string
  strong?: boolean
  next?: string
  pending?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
        ui.line
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        {icon && <span className="flex shrink-0">{icon}</span>}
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

function CardHeader({
  icon,
  title,
  aside,
}: {
  icon: React.ReactNode
  title: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center',
          radius.inner,
          ui.fillTwo
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 truncate font-semibold">{title}</span>
      {aside && <span className="ml-auto shrink-0">{aside}</span>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Upgrade insights                                                    */
/* ------------------------------------------------------------------ */

type Readiness = 'Blocked' | 'Ready' | 'Fix PR open'

const readinessTone = {
  Blocked: 'danger',
  Ready: 'success',
  'Fix PR open': 'info',
} as const

const insights: {
  cluster: string
  account: string
  region: string
  version: string
  addon?: string
  readiness: Readiness
}[] = [
  {
    cluster: 'prod-us-east',
    account: 'acct-prod',
    region: 'us-east-1',
    version: '1.31 → 1.32',
    addon: 'vpc-cni',
    readiness: 'Blocked',
  },
  {
    cluster: 'prod-eu',
    account: 'acct-prod',
    region: 'eu-west-1',
    version: '1.31 → 1.32',
    readiness: 'Ready',
  },
  {
    cluster: 'staging',
    account: 'acct-stage',
    region: 'us-west-2',
    version: '1.31 → 1.32',
    addon: 'coredns',
    readiness: 'Fix PR open',
  },
  {
    cluster: 'dev-ap',
    account: 'acct-dev',
    region: 'ap-south-1',
    version: '1.32 → 1.33',
    readiness: 'Ready',
  },
]

const readinessColumn = 'w-[92px] justify-center'

/**
 * Upgrade insights: every cluster across accounts and regions in one list.
 * Each row resolves to its readiness; risky add-ons are named on the row.
 */
export function UpgradeInsightsShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(insights.length + 1, { stepMs: 700 })
  const done = phase > insights.length
  const ready = insights.filter((row) => row.readiness === 'Ready').length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<KubernetesAltIcon size={13} />}
            title="Upgrade insights"
            aside={<Chip>All accounts</Chip>}
          />
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {insights.map((row, i) => {
              const checked = phase > i
              return (
                <li
                  key={row.cluster}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">
                      {row.cluster}
                    </span>
                    <span
                      className={cn(
                        'flex min-w-0 items-center gap-2 text-[12px]',
                        ui.xlight
                      )}
                    >
                      <span className="font-console-mono shrink-0 text-[11px]">
                        {row.version}
                      </span>
                      <span className="truncate">
                        {row.region}, {row.account}
                      </span>
                    </span>
                  </span>
                  {row.addon && (
                    <Reveal show={checked}>
                      <Chip className="font-console-mono font-normal">
                        {row.addon}
                      </Chip>
                    </Reveal>
                  )}
                  {checked ? (
                    <Chip
                      tone={readinessTone[row.readiness]}
                      className={readinessColumn}
                    >
                      {row.readiness}
                    </Chip>
                  ) : (
                    <Chip className={readinessColumn}>
                      <Spinner /> Checking
                    </Chip>
                  )}
                </li>
              )
            })}
          </ul>
          <StatusRow
            icon={done ? <Check /> : <Spinner />}
            status={
              done
                ? `${ready} of ${insights.length} clusters ready`
                : 'Checking every account'
            }
            strong={done}
            next={done ? 'Fix PRs' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Cluster drain                                                       */
/* ------------------------------------------------------------------ */

type Token = { text: string; tone?: 'key' | 'num' | 'str' }

// The ClusterDrain spec already on the page, one array per line.
const drainSpec: Token[][] = [
  [{ text: 'kind:', tone: 'key' }, { text: ' ClusterDrain' }],
  [{ text: 'spec:', tone: 'key' }],
  [{ text: '  ' }, { text: 'flowControl:', tone: 'key' }],
  [
    { text: '    ' },
    { text: 'maxConcurrency:', tone: 'key' },
    { text: ' ' },
    { text: '10', tone: 'num' },
  ],
  [{ text: '  ' }, { text: 'labelSelector:', tone: 'key' }],
  [{ text: '    ' }, { text: 'matchLabels:', tone: 'key' }],
  [
    { text: '      deployments.plural.sh/drainable: ' },
    { text: '"true"', tone: 'str' },
  ],
]

const tokenTone = {
  key: 'text-(--s-action)',
  num: 'text-(--s-warning)',
  str: 'text-(--s-success)',
}

const WAVES = 3

/**
 * Cluster drain: the ClusterDrain spec in a code well, and the drain
 * restarting opted-in workloads wave by wave instead of node by node.
 */
export function ClusterDrainShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(WAVES + 1, { stepMs: 1100 })
  const drained = phase > WAVES

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <div
            className={cn(
              'flex items-center gap-2.5 border-b px-4 py-3',
              ui.line
            )}
          >
            <span className="font-console-mono truncate text-[12px] font-semibold">
              cluster-drain.yaml
            </span>
            <span className="ml-auto">
              {drained ? (
                <Chip tone="success">Drained</Chip>
              ) : (
                <Chip tone="info">
                  <Spinner /> Draining
                </Chip>
              )}
            </span>
          </div>
          <div className="px-4 py-3.5">
            <pre
              className={cn(
                'font-console-mono m-0 overflow-x-auto bg-(--s-well) px-3 py-2.5 text-[11px] leading-[1.7]',
                radius.inner,
                ui.light
              )}
            >
              {drainSpec.map((line, i) => (
                <div key={i}>
                  {line.map((token, j) => (
                    <span
                      key={j}
                      className={token.tone && tokenTone[token.tone]}
                    >
                      {token.text}
                    </span>
                  ))}
                </div>
              ))}
            </pre>
            <div className="mt-3 flex items-center gap-1.5">
              {Array.from({ length: WAVES }, (_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-1 flex-1 overflow-hidden rounded-full',
                    ui.fillTwo
                  )}
                >
                  <motion.div
                    initial={false}
                    animate={{ width: phase > i ? '100%' : '0%' }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                    className="h-full bg-(--s-success-line)"
                  />
                </div>
              ))}
            </div>
          </div>
          <StatusRow
            icon={drained ? <Check /> : <Spinner />}
            status={
              drained
                ? 'No downtime'
                : `Restarting wave ${Math.min(phase + 1, WAVES)} of ${WAVES}`
            }
            strong={drained}
            next={drained ? 'Upgrade nodes' : '10 at a time'}
            pending={!drained}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Pipelines                                                           */
/* ------------------------------------------------------------------ */

const stages = ['dev', 'staging', 'prod'] as const
const stageColumn = 'w-[92px] justify-center'

/**
 * Pipelines: the upgrade promotes dev → staging → prod. Prod waits at an
 * approval gate on its promotion PR, then rolls out and is logged in Git.
 */
export function PipelineRolloutShot({ theme = 'dark' }: ShotProps) {
  // 0 dev, 1 staging, 2 prod gate, 3 approved, 4 prod upgraded
  const { ref, phase } = useLoopPhase(4)
  const approved = phase >= 3
  const shipped = phase >= 4

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        {stages.slice(0, 2).map((stage, i) => (
          <div key={stage}>
            <Card>
              <div className="flex items-center gap-2.5 px-4 py-3">
                <span className="shrink-0 font-semibold">{stage}</span>
                <span
                  className={cn(
                    'font-console-mono truncate text-[11px]',
                    ui.xlight
                  )}
                >
                  1.31 → 1.32
                </span>
                <span className="ml-auto">
                  <StageChip
                    done={phase > i}
                    running={phase === i}
                  />
                </span>
              </div>
            </Card>
            <Connector />
          </div>
        ))}
        <Card>
          <div
            className={cn(
              'flex items-center gap-2.5 border-b px-4 py-3',
              ui.line
            )}
          >
            <span className="shrink-0 font-semibold">prod</span>
            <span
              className={cn(
                'font-console-mono truncate text-[11px]',
                ui.xlight
              )}
            >
              1.31 → 1.32
            </span>
            <span className="ml-auto">
              {shipped ? (
                <StageChip done />
              ) : approved ? (
                <StageChip running />
              ) : phase >= 2 ? (
                <Chip
                  tone="warning"
                  className={stageColumn}
                >
                  Needs approval
                </Chip>
              ) : (
                <Chip className={stageColumn}>Queued</Chip>
              )}
            </span>
          </div>
          <div className="flex items-center gap-2.5 px-4 py-3">
            <PrOpenIcon size={13} />
            <span className="min-w-0 flex-1 truncate">
              Promote 1.32 to prod
            </span>
            <motion.span
              initial={false}
              animate={{ scale: phase === 3 ? [1, 0.94, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'inline-flex min-h-8 shrink-0 items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors duration-300',
                radius.inner,
                approved
                  ? doneButton
                  : phase >= 2
                    ? actionButton
                    : 'border border-transparent bg-(--s-fill2) text-(--s-faint)'
              )}
            >
              {approved && <Check />}
              {approved ? 'Approved' : 'Approve'}
            </motion.span>
          </div>
          <StatusRow
            icon={shipped ? <Check /> : approved ? <Spinner /> : undefined}
            status={
              shipped
                ? 'Recorded in Git'
                : approved
                  ? 'Rolling out to prod'
                  : 'Nothing ships without approval'
            }
            strong={shipped}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

function StageChip({ done, running }: { done?: boolean; running?: boolean }) {
  if (done)
    return (
      <Chip
        tone="success"
        className={stageColumn}
      >
        Upgraded
      </Chip>
    )
  if (running)
    return (
      <Chip
        tone="info"
        className={stageColumn}
      >
        <Spinner /> Upgrading
      </Chip>
    )
  return <Chip className={stageColumn}>Queued</Chip>
}
