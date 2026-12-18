'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import {
  AiSparkleOutlineIcon,
  KubernetesAltIcon,
  PrOpenIcon,
  StackIcon,
} from '../consoleIcons'
import {
  AgentAvatar,
  agentFrame,
  Card,
  Check,
  Chip,
  Connector,
  Cursor,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for Plural AI on the data-driven content pages: the insights
 * summary on a service, insights across Terraform and Kubernetes, a suggested
 * fix that becomes a PR, a plain-words explanation of a failed stack, and a
 * chat request that ends in a PR. Built on the shot kit; see
 * docs/product-shots.md. Labels follow the console ("insights summary",
 * "View evidence", "Suggest a fix", "Create PR"). Clusters, services, stacks
 * and repos are illustrative, not the Workbenches demo.
 */

type ShotProps = { theme?: ShotTheme }

/** Square icon tile for card headers and rows. */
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

/** The console's filled AI sparkle, in the info blue it uses for fresh insights. */
function SparkleFilled({ size = 14 }: { size?: number }) {
  return (
    <AiSparkleOutlineIcon
      size={size}
      className="text-(--s-info) [&_path]:fill-current"
    />
  )
}

function CardHeader({
  icon,
  title,
  sub,
  chip,
}: {
  icon: React.ReactNode
  title: string
  sub?: string
  chip?: React.ReactNode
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
      {chip}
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

/* ------------------------------------------------------------------ */
/* Insights summary                                                    */
/* ------------------------------------------------------------------ */

const services: {
  name: string
  namespace: string
  status: 'Healthy' | 'Pending'
  insight?: boolean
}[] = [
  { name: 'payments-api', namespace: 'payments', status: 'Healthy' },
  {
    name: 'ingress-nginx',
    namespace: 'ingress-nginx',
    status: 'Pending',
    insight: true,
  },
  { name: 'cert-manager', namespace: 'cert-manager', status: 'Healthy' },
  { name: 'external-dns', namespace: 'external-dns', status: 'Healthy' },
  { name: 'checkout', namespace: 'checkout', status: 'Healthy' },
]

const SUMMARY_ROW = 1
const statusColumn = 'w-[68px] justify-center'

/**
 * Insights summary: a service list where one service is stuck in Pending.
 * The pointer moves to its AI sparkle and the insights summary opens with
 * the likely cause, the same tooltip the console shows on a service.
 */
export function InsightSummaryShot({ theme = 'light' }: ShotProps) {
  // 0 list, 1 pointer on the sparkle, 2 summary open
  const { ref, phase } = useLoopPhase(2, { stepMs: 1100 })
  const open = phase >= 2

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card className="overflow-visible">
          <CardHeader
            icon={
              <IconTile>
                <KubernetesAltIcon size={14} />
              </IconTile>
            }
            title="Services"
            sub="prod-us-east"
          />
          <ul className="m-0 list-none p-0">
            {services.map((row, i) => (
              <li
                key={row.name}
                className={cn(
                  'relative flex items-center gap-3 px-4 py-2.5',
                  i > 0 && 'border-t',
                  ui.line
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {row.name}
                  </span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {row.namespace}
                  </span>
                </span>
                <Chip
                  tone={row.status === 'Healthy' ? 'success' : 'warning'}
                  className={statusColumn}
                >
                  {row.status}
                </Chip>
                <span className="relative flex shrink-0">
                  <span
                    className={cn(
                      'flex size-7 items-center justify-center border transition-colors duration-300',
                      radius.inner,
                      row.insight && phase >= 1
                        ? 'border-(--s-info-line) bg-(--s-info-bg)'
                        : 'border-transparent'
                    )}
                  >
                    {row.insight ? (
                      <SparkleFilled />
                    ) : (
                      <span className="size-3.5" />
                    )}
                  </span>
                  {i === SUMMARY_ROW && (
                    <Cursor
                      at={
                        phase >= 1
                          ? { left: '12px', top: '10px' }
                          : { left: '-150px', top: '96px' }
                      }
                      pressed={phase === 1}
                    />
                  )}
                </span>
                {i === SUMMARY_ROW && (
                  <motion.div
                    initial={false}
                    animate={{ opacity: open ? 1 : 0, y: open ? 0 : 6 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    style={{
                      backgroundImage:
                        'linear-gradient(var(--s-card), var(--s-card)), linear-gradient(to bottom, var(--s-info-line), var(--s-line-strong))',
                      backgroundOrigin: 'border-box',
                      backgroundClip: 'padding-box, border-box',
                    }}
                    className={cn(
                      'pointer-events-none absolute top-[calc(100%-4px)] right-3 z-10 w-[min(320px,calc(100%-24px))] border border-transparent px-4 py-3 shadow-(--s-glow)',
                      radius.card
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'text-[11px] font-semibold tracking-[0.08em] uppercase',
                          ui.xlight
                        )}
                      >
                        Insights summary
                      </span>
                      <span className="text-[11px] text-(--s-faint)">
                        2 minutes ago
                      </span>
                    </div>
                    <p className="m-0 mt-1.5 text-[12px] leading-[1.55] text-(--s-light)">
                      The ingress-nginx-controller service is stuck in Pending
                      because the cloud load balancer can&apos;t be created: the
                      account is at its load balancer quota. Raise the quota or
                      reuse an existing load balancer.
                    </p>
                  </motion.div>
                )}
              </li>
            ))}
          </ul>
          <StatusRow
            icon={open ? <SparkleFilled /> : <Spinner />}
            status={open ? 'Likely cause found' : 'Watching 5 services'}
            strong={open}
            next={open ? 'View evidence' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Insights across Terraform and Kubernetes                            */
/* ------------------------------------------------------------------ */

const insights: {
  kind: 'stack' | 'service'
  title: string
  checking: string
  file: string
}[] = [
  {
    kind: 'stack',
    title: 'Invalid EC2 instance type',
    checking: 'Reading the Terraform run',
    file: 'ec2-workers/main.tf',
  },
  {
    kind: 'service',
    title: 'Image pull failure',
    checking: 'Checking live pod state',
    file: 'payments-api/values.yaml',
  },
  {
    kind: 'service',
    title: 'OOMKilled after deploy',
    checking: 'Comparing cluster metadata',
    file: 'checkout/deployment.yaml',
  },
]

const insightColumn = 'w-[86px] justify-center'

/**
 * AI insights: issues from Terraform stacks and Kubernetes services in one
 * list. Plural reads run state, cluster metadata and live state, then each
 * row lands on the file that needs the change.
 */
export function AiInsightsShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(insights.length, { stepMs: 900 })
  const done = phase >= insights.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <SparkleFilled />
              </IconTile>
            }
            title="Insights"
            chip={<Chip>All clusters</Chip>}
          />
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {insights.map((row, i) => {
              const found = phase > i
              return (
                <li
                  key={row.title}
                  className="flex items-center gap-3"
                >
                  <IconTile>
                    {row.kind === 'stack' ? (
                      <StackIcon size={14} />
                    ) : (
                      <KubernetesAltIcon size={14} />
                    )}
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {row.title}
                    </span>
                    {found ? (
                      <span
                        className={cn(
                          'font-console-mono block truncate text-[11px]',
                          ui.light
                        )}
                      >
                        {row.file}
                      </span>
                    ) : (
                      <span
                        className={cn('block truncate text-[12px]', ui.xlight)}
                      >
                        {row.checking}
                      </span>
                    )}
                  </span>
                  {found ? (
                    <Chip
                      tone="success"
                      className={insightColumn}
                    >
                      Fix ready
                    </Chip>
                  ) : (
                    <Chip className={insightColumn}>
                      <Spinner /> Analyzing
                    </Chip>
                  )}
                </li>
              )
            })}
          </ul>
          <StatusRow
            icon={done ? <Check /> : <Spinner />}
            status={done ? '3 root causes found' : 'Finding root causes'}
            strong={done}
            next={done ? 'Suggest a fix' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Suggested fix → PR                                                  */
/* ------------------------------------------------------------------ */

const fixDiff: { text: string; tone?: 'add' | 'del' }[] = [
  { text: '  resource "aws_instance" "worker" {' },
  { text: '-   instance_type = "t3.mega"', tone: 'del' },
  { text: '+   instance_type = "t3.large"', tone: 'add' },
  { text: '  }' },
]

const diffTone = {
  add: 'bg-(--s-success-bg) text-(--s-success)',
  del: 'bg-(--s-danger-bg) text-(--s-danger)',
}

/**
 * Suggest a fix: a failed stack's insight becomes a concrete Terraform
 * change, and the fix goes out as a PR in the usual Git workflow.
 */
export function SuggestedFixShot({ theme = 'light' }: ShotProps) {
  // 0 writing, 1 fix ready, 2 opening PR, 3 PR opened
  const { ref, phase } = useLoopPhase(3, { stepMs: 1100 })
  const ready = phase >= 1
  const opened = phase >= 3

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <StackIcon size={14} />
              </IconTile>
            }
            title="Invalid EC2 instance type"
            sub="Stack ec2-workers"
            chip={<Chip tone="danger">Failed</Chip>}
          />
        </Card>
        <Connector />
        <Card className={agentFrame}>
          <CardHeader
            icon={<AgentAvatar size={28} />}
            title="Suggest a fix"
          />
          <div className="px-4 py-3.5">
            <p className="m-0 text-[13px] leading-[1.5] text-(--s-light)">
              The run failed because{' '}
              <code className="font-console-mono text-[12px]">t3.mega</code>{' '}
              isn&apos;t an EC2 instance type. Set a valid size in the
              stack&apos;s Terraform.
            </p>
            <Reveal
              show={ready}
              className={cn(
                'mt-3 overflow-hidden border',
                radius.inner,
                ui.line
              )}
            >
              <div
                className={cn(
                  'font-console-mono truncate border-b px-3 py-1.5 text-[11px]',
                  ui.line,
                  ui.fill,
                  ui.xlight
                )}
              >
                ec2-workers/main.tf
              </div>
              <pre className="font-console-mono m-0 overflow-x-auto bg-(--s-well) py-1.5 text-[11px] leading-[1.7]">
                {fixDiff.map((line) => (
                  <div
                    key={line.text}
                    className={cn(
                      'px-3 whitespace-pre',
                      line.tone ? diffTone[line.tone] : ui.light
                    )}
                  >
                    {line.text}
                  </div>
                ))}
              </pre>
            </Reveal>
          </div>
          <StatusRow
            icon={
              opened ? (
                <PrOpenIcon size={13} />
              ) : ready ? (
                <Check />
              ) : (
                <Spinner />
              )
            }
            status={
              opened
                ? 'PR #233 opened'
                : ready
                  ? 'Fix ready'
                  : 'Reading run logs and code'
            }
            strong={ready}
            next={opened ? 'View PR' : ready ? 'Create PR' : undefined}
            pending={phase === 2}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Explain with AI                                                     */
/* ------------------------------------------------------------------ */

const stacks: {
  name: string
  repo: string
  status: 'Successful' | 'Failed' | 'Pending'
}[] = [
  { name: 'vpc-core', repo: 'acme/infra', status: 'Successful' },
  { name: 'gke-fleet', repo: 'acme/infra', status: 'Failed' },
  { name: 'stacks-iam', repo: 'acme/platform', status: 'Pending' },
]

const stackTone = {
  Successful: 'success',
  Failed: 'danger',
  Pending: 'warning',
} as const

const stackColumn = 'w-[76px] justify-center'

/**
 * Explain with AI: a developer opens a failed stack they don't own and
 * Plural explains the error in plain words, with what to do next.
 */
export function ExplainWithAiShot({ theme = 'light' }: ShotProps) {
  // 0 list, 1 explaining, 2 answer
  const { ref, phase } = useLoopPhase(2, { stepMs: 1200 })
  const answered = phase >= 2

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <ul className="m-0 list-none p-0">
            {stacks.map((row, i) => (
              <li
                key={row.name}
                className={cn(
                  'flex items-center gap-3 px-4 py-2.5 transition-colors duration-300',
                  i > 0 && 'border-t',
                  ui.line,
                  row.status === 'Failed' && phase >= 1 && ui.fill
                )}
              >
                <IconTile>
                  <StackIcon size={14} />
                </IconTile>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">
                    {row.name}
                  </span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {row.repo}
                  </span>
                </span>
                <Chip
                  tone={stackTone[row.status]}
                  className={stackColumn}
                >
                  {row.status}
                </Chip>
              </li>
            ))}
          </ul>
        </Card>
        <Connector />
        <Card className={agentFrame}>
          <CardHeader
            icon={<AgentAvatar size={28} />}
            title="Explain with AI"
            sub="Why did gke-fleet fail?"
          />
          <div className="min-h-[132px] px-4 py-3.5">
            {answered ? (
              <Reveal show>
                <p className="m-0 text-[13px] leading-[1.5] text-(--s-light)">
                  The apply stopped because the new node pool asks for more CPUs
                  than the project&apos;s quota in us-central1 allows.
                </p>
                <ul className="m-0 mt-2.5 flex list-none flex-col gap-1.5 p-0 text-[12px]">
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5" />
                    <span className="text-(--s-light)">
                      Request a CPU quota increase
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="mt-0.5" />
                    <span className="text-(--s-light)">
                      Or lower{' '}
                      <code className="font-console-mono text-[11px]">
                        node_count
                      </code>{' '}
                      from 6 to 4
                    </span>
                  </li>
                </ul>
              </Reveal>
            ) : (
              <span
                className={cn('flex items-center gap-2 text-[12px]', ui.xlight)}
              >
                {phase >= 1 && <Spinner />}
                {phase >= 1 ? 'Reading the run logs' : 'Select a stack'}
              </span>
            )}
          </div>
          <StatusRow
            icon={answered ? <Check /> : <Spinner />}
            status={answered ? 'Explained in plain words' : 'Explaining'}
            strong={answered}
            next={answered ? 'Suggest a fix' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Chat → PR                                                           */
/* ------------------------------------------------------------------ */

const chatSteps: React.ReactNode[] = [
  <>
    Found <span className="font-semibold">elasticsearch</span> in acme/infra
  </>,
  <>
    Set replicas <span className="font-console-mono text-[11px]">3 → 6</span> in
    values.yaml
  </>,
  <>Ran checks on the change</>,
]

/**
 * AI that acts: a plain request in chat turns into a change in Git. Plural
 * finds the service, edits the values and opens a PR for review.
 */
export function ChatToPrShot({ theme = 'light' }: ShotProps) {
  // 0 request, 1..3 steps, 4 PR opened
  const { ref, phase } = useLoopPhase(chatSteps.length + 1, { stepMs: 900 })
  const opened = phase > chatSteps.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex justify-end">
              <span
                className={cn(
                  'max-w-[85%] border px-3 py-2 text-[13px]',
                  radius.inner,
                  ui.line,
                  ui.fillTwo
                )}
              >
                Double the size of the elasticsearch cluster
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <AgentAvatar size={24} />
              <ul className="m-0 flex min-w-0 flex-1 list-none flex-col gap-2 p-0 pt-0.5 text-[12px]">
                {chatSteps.map((step, i) => (
                  <motion.li
                    key={i}
                    initial={false}
                    animate={{
                      opacity: phase >= i ? 1 : 0,
                      y: phase >= i ? 0 : 6,
                    }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="flex items-center gap-2"
                  >
                    <span className="flex size-3.5 shrink-0 items-center justify-center">
                      {phase > i ? <Check /> : <Spinner />}
                    </span>
                    <span className="min-w-0 truncate text-(--s-light)">
                      {step}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
          <StatusRow
            icon={opened ? <PrOpenIcon size={13} /> : <Spinner />}
            status={opened ? 'PR #233 opened' : 'Working on it'}
            strong={opened}
            next={opened ? 'Review' : phase >= 2 ? 'Opening PR' : undefined}
            pending={!opened}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}
