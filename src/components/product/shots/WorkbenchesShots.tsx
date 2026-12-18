'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { PrOpenIcon, StackIcon } from '../consoleIcons'
import {
  ClockIcon,
  GitHubLogo,
  LinearLogo,
  PagerDutyLogo,
  PrometheusLogo,
  SlackLogo,
} from '../integrationLogos'
import {
  AgentAvatar,
  agentFrame,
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

/*
 * Product shots for the Workbenches page, built on the shot kit (see
 * docs/product-shots.md). Data comes from the Workbenches demo
 * (public/workbench-demo): demo-workbench, the Flow 500s alert on demo-prod
 * and PR #232 in pluralsh/plrl-cd-test. Looping shots animate only while on
 * screen; reduced motion shows the finished state.
 */

type ShotProps = { theme?: ShotTheme }

/** Edge-to-edge stage for the top of a caption card (Governed, On your terms). */
function CardStage({
  theme,
  children,
}: React.PropsWithChildren<{ theme: ShotTheme }>) {
  return (
    <div aria-hidden="true">
      <SnippetStage
        theme={theme}
        className="min-h-[230px] rounded-none border-0 border-b px-5 py-6"
      >
        {children}
      </SnippetStage>
    </div>
  )
}

/** Card header with an icon tile (or avatar) and a title. */
function CardHeader({
  icon,
  title,
  sub,
  aside,
}: {
  icon: React.ReactNode
  title: string
  sub?: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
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

function IconTile({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo
      )}
    >
      {children}
    </span>
  )
}

/**
 * Card footer: current status on the left, the next step on the right
 * (muted with a spinner while it runs, action-colored with an arrow once it's
 * ready). Mirrors StatusRow in AgentFlowPanels.
 */
function StatusFooter({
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

/* ── Build your own ─────────────────────────────────────────────────────── */

// Tools from demo-workbench's sidebar; access levels are illustrative.
const tools = [
  { name: 'Prometheus', Logo: PrometheusLogo, access: 'Read', on: true },
  { name: 'PagerDuty', Logo: PagerDutyLogo, access: 'Read', on: true },
  { name: 'GitHub', Logo: GitHubLogo, access: 'Open PRs', on: true },
  { name: 'Slack', Logo: SlackLogo, access: 'Post', on: true },
  { name: 'Linear', Logo: LinearLogo, access: 'Off', on: false },
]

/** Connect tools: each tool the workbench gets, with exactly its access. */
export function ToolsShot({ theme = 'light' }: ShotProps) {
  return (
    <div aria-hidden="true">
      <SnippetStage theme={theme}>
        <Card>
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="demo-workbench"
            sub="Tools"
          />
          <div className="flex flex-col gap-2 px-4 py-3.5">
            {tools.map(({ name, Logo, access, on }) => (
              <div
                key={name}
                className="flex items-center gap-2.5"
              >
                <IconTile>
                  <Logo size={13} />
                </IconTile>
                <span
                  className={cn('min-w-0 flex-1 truncate', !on && ui.xlight)}
                >
                  {name}
                </span>
                <Chip
                  tone={on ? 'success' : 'neutral'}
                  className="w-[72px] justify-center"
                >
                  {access}
                </Chip>
              </div>
            ))}
          </div>
          <StatusFooter
            icon={<Check />}
            status="Scoped to demo-prod"
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

// The three subagents from the demo job and what each was asked to do.
const subagents = [
  { name: 'Observability', task: 'Query metrics and logs for /ping' },
  { name: 'Infrastructure', task: 'Rule out pod and node failures' },
  { name: 'Coding', task: 'Inspect app/main.py, open a fix' },
]
// Phase at which each subagent finishes (they all start at once).
const subagentDoneAt = [3, 2, 4]

/** Subagents: observability, infrastructure and code work at the same time. */
export function SubagentsShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(5, { stepMs: 900 })
  const found = phase >= 4
  const opened = phase >= 5

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card className={agentFrame}>
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="Investigate Flow 500s"
            sub="New job in demo-workbench"
          />
          <div className="flex flex-col gap-3 px-4 py-3.5">
            {subagents.map(({ name, task }, i) => {
              const started = phase >= 1
              const done = phase >= subagentDoneAt[i]!
              return (
                <div
                  key={name}
                  className="flex items-center gap-2.5"
                >
                  <span className="flex w-3.5 shrink-0 justify-center">
                    {done ? <Check /> : started ? <Spinner /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{name}</span>
                    <span
                      className={cn('block truncate text-[12px]', ui.xlight)}
                    >
                      {task}
                    </span>
                  </span>
                  <Chip
                    tone={done ? 'success' : started ? 'info' : 'neutral'}
                    className="w-[64px] justify-center"
                  >
                    {done ? 'Done' : started ? 'Running' : 'Queued'}
                  </Chip>
                </div>
              )
            })}
          </div>
          <StatusFooter
            icon={
              opened ? (
                <PrOpenIcon size={13} />
              ) : found ? (
                <Check />
              ) : (
                <Spinner />
              )
            }
            status={
              opened
                ? 'PR #232 opened'
                : found
                  ? 'Root cause found'
                  : 'Working in parallel'
            }
            strong={found}
            next={opened ? 'Review' : found ? 'Opening PR' : undefined}
            pending={found && !opened}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

// Runbook steps follow the demo job's plan for the Flow 500s alert.
const runbookSteps = [
  'Check 5xx rate on demo-prod',
  'Pull pod logs for errors',
  'Rule out restarts and OOMs',
  'Open a minimal fix PR',
]

/** Runbooks: the agent works through your team's runbook, step by step. */
export function RunbookShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(runbookSteps.length, { stepMs: 1000 })
  const done = phase >= runbookSteps.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <div
            className={cn(
              'font-console-mono flex items-center gap-2.5 border-b px-4 py-3 text-[11px]',
              ui.line,
              ui.fill
            )}
          >
            <span className={cn('truncate', ui.light)}>
              runbooks/flow-5xx-triage.md
            </span>
          </div>
          <div className="px-4 py-3.5">
            <div
              className={cn(
                'font-console-mono flex flex-col gap-1.5 bg-(--s-well) px-3 py-2.5 text-[11px] leading-[1.6]',
                radius.inner
              )}
            >
              <span className={ui.xlight}>## Flow 500s</span>
              {runbookSteps.map((step, i) => (
                <span
                  key={step}
                  className="flex items-center gap-2"
                >
                  <span className="shrink-0 text-(--s-action)">{i + 1}.</span>
                  <span
                    className={cn(
                      'min-w-0 flex-1 truncate transition-colors duration-300',
                      phase > i ? ui.light : ui.xlight
                    )}
                  >
                    {step}
                  </span>
                  <span className="flex w-3.5 shrink-0 justify-center">
                    {phase > i ? <Check /> : phase === i ? <Spinner /> : null}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <StatusFooter
            icon={done ? <Check /> : <AgentAvatar size={16} />}
            status={
              done ? 'Runbook followed' : `demo-workbench on step ${phase + 1}`
            }
            strong={done}
            next={done ? 'Review PR #232' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ── Always on ──────────────────────────────────────────────────────────── */

// The demo job's trace: routing, three subagents, then the PR. Tool-call
// counts are from the demo run; bar timings are illustrative.
const trace = [
  { name: 'Routing', calls: 2, start: 0, end: 8 },
  { name: 'Observability', calls: 3, start: 8, end: 52 },
  { name: 'Infrastructure', calls: 1, start: 30, end: 58 },
  { name: 'Coding', calls: 3, start: 52, end: 90 },
  { name: 'PR #232', calls: 0, start: 90, end: 100, pr: true },
]

/** Job tracing: every run of the workbench, step by step on one timeline. */
export function JobTraceShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(trace.length, { stepMs: 800 })
  const done = phase >= trace.length

  return (
    <div
      aria-hidden="true"
      className="h-full"
    >
      <SnippetStage
        stageRef={ref}
        theme={theme}
        className="h-full"
      >
        <Card>
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="Investigate Flow 500s"
            sub="Job trace"
            aside={
              done ? (
                <Chip tone="success">Done in 9m</Chip>
              ) : (
                <Chip tone="info">
                  <Spinner /> Running
                </Chip>
              )
            }
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            {trace.map((row, i) => (
              <div
                key={row.name}
                className="flex items-center gap-3 text-[12px]"
              >
                <span
                  className={cn(
                    'w-[92px] shrink-0 truncate',
                    row.pr ? 'font-console-mono text-[11px]' : ui.light
                  )}
                >
                  {row.name}
                </span>
                <span
                  className={cn(
                    'relative h-2 min-w-0 flex-1 rounded-full',
                    ui.fillTwo
                  )}
                >
                  <motion.span
                    initial={false}
                    animate={{
                      width: phase > i ? `${row.end - row.start}%` : '0%',
                    }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    style={{ left: `${row.start}%` }}
                    className={cn(
                      'absolute inset-y-0 rounded-full',
                      row.pr ? 'bg-(--s-success-line)' : 'bg-(--s-action)'
                    )}
                  />
                </span>
                <span
                  className={cn(
                    'font-console-mono w-[46px] shrink-0 text-right text-[11px]',
                    ui.xlight
                  )}
                >
                  {row.calls ? `${row.calls} calls` : ''}
                </span>
              </div>
            ))}
          </div>
          <StatusFooter
            icon={done ? <PrOpenIcon size={13} /> : <Spinner />}
            status={done ? 'PR #232 opened' : 'Tracing every tool call'}
            strong={done}
            next={done ? 'Review' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ── Governed by design ─────────────────────────────────────────────────── */

/** Every change is a PR: the agent's fix waits for a human to approve. */
export function PrReviewShot({ theme = 'light' }: ShotProps) {
  return (
    <CardStage theme={theme}>
      <Card className="text-[12px]">
        <CardHeader
          icon={
            <IconTile>
              <PrOpenIcon size={13} />
            </IconTile>
          }
          title="Remove exception in /ping handler"
          sub={
            <span className="flex items-center gap-1.5">
              <AgentAvatar size={14} />
              <span className="truncate">Opened by demo-workbench</span>
            </span>
          }
          aside={<Chip tone="success">Open</Chip>}
        />
        <div className="font-console-mono flex items-center gap-2 px-4 py-2.5 text-[11px]">
          <span className={cn('min-w-0 truncate', ui.light)}>
            pluralsh/plrl-cd-test #232
          </span>
          <span className="shrink-0 text-(--s-success)">+1</span>
          <span className="shrink-0 text-(--s-danger)">−3</span>
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-2.5',
            ui.line
          )}
        >
          <span className={cn('truncate', ui.xlight)}>Ready for review</span>
          <span
            className={cn(
              'inline-flex min-h-7 shrink-0 items-center px-3 font-semibold whitespace-nowrap',
              radius.inner,
              actionButton
            )}
          >
            Approve
          </span>
        </div>
      </Card>
    </CardStage>
  )
}

// Example permissions for demo-workbench; illustrative.
const permissions = [
  { action: 'Read cluster state', allowed: true },
  { action: 'Open pull requests', allowed: true },
  { action: 'kubectl apply', allowed: false, mono: true },
]

/** Scoped permissions: what the workbench may and may not do. */
export function ScopedAccessShot({ theme = 'light' }: ShotProps) {
  return (
    <CardStage theme={theme}>
      <Card className={cn('text-[12px]', agentFrame)}>
        <CardHeader
          icon={<AgentAvatar size={20} />}
          title="demo-workbench"
          aside={<Chip>demo-prod</Chip>}
        />
        <div className="flex flex-col gap-2 px-4 py-3">
          {permissions.map(({ action, allowed, mono }) => (
            <div
              key={action}
              className="flex items-center justify-between gap-3"
            >
              <span
                className={cn(
                  'min-w-0 truncate',
                  mono && 'font-console-mono text-[11px]',
                  ui.light
                )}
              >
                {action}
              </span>
              <Chip
                tone={allowed ? 'success' : 'danger'}
                className="w-[52px] justify-center"
              >
                {allowed ? 'Allow' : 'Deny'}
              </Chip>
            </div>
          ))}
        </div>
      </Card>
    </CardStage>
  )
}

// Tool calls from the demo job (prefix dropped); times are illustrative,
// counted from the job's 00:00:08 UTC start.
const auditLog = [
  { time: '00:00:14', call: 'prometheus_query' },
  { time: '00:01:02', call: 'get_pod_logs' },
  { time: '00:03:40', call: 'read_file app/main.py' },
  { time: '00:08:51', call: 'create_pr #232', pr: true },
]

/** Full audit trail: every tool call the agent made, in order. */
export function AuditTrailShot({ theme = 'light' }: ShotProps) {
  return (
    <CardStage theme={theme}>
      <Card className="text-[12px]">
        <CardHeader
          icon={<AgentAvatar size={20} />}
          title="Investigate Flow 500s"
        />
        <div className="font-console-mono flex flex-col gap-1.5 px-4 py-3 text-[11px]">
          {auditLog.map(({ time, call, pr }) => (
            <div
              key={call}
              className="flex items-center gap-3"
            >
              <span className={cn('shrink-0', ui.xlight)}>{time}</span>
              <span
                className={cn(
                  'min-w-0 truncate',
                  pr ? 'text-(--s-action)' : ui.light
                )}
              >
                {call}
              </span>
            </div>
          ))}
        </div>
        <StatusFooter
          icon={<Check />}
          status="Recorded in the audit log"
        />
      </Card>
    </CardStage>
  )
}

/* ── On your terms ──────────────────────────────────────────────────────── */

const providers = ['Anthropic', 'OpenAI', 'Bedrock', 'Azure']

/** Bring your own LLM: the workbench uses the provider you pick. */
export function ModelChoiceShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(providers.length - 1, {
    stepMs: 1400,
  })
  const selected = phase % providers.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
        className="min-h-[230px] rounded-none border-0 border-b px-5 py-6"
      >
        <Card className={cn('text-[12px]', agentFrame)}>
          <CardHeader
            icon={<AgentAvatar size={20} />}
            title="demo-workbench"
            sub="Model provider"
          />
          <div className="grid grid-cols-2 gap-1.5 px-4 py-3">
            {providers.map((provider, i) => (
              <span
                key={provider}
                className={cn(
                  'flex min-h-8 items-center justify-between gap-2 border px-2.5 font-semibold whitespace-nowrap transition-colors duration-300',
                  radius.inner,
                  i === selected
                    ? actionButton
                    : cn(ui.fill, ui.line, ui.xlight)
                )}
              >
                {provider}
                {i === selected && <Check className="text-(--s-action)" />}
              </span>
            ))}
          </div>
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ── Scheduled jobs (homepage use cases) ────────────────────────────────── */

/** Clock and schedule line for a cron-triggered job. */
function Schedule({ children }: React.PropsWithChildren) {
  return (
    <span className="flex items-center gap-1.5">
      <ClockIcon size={11} />
      <span className="truncate">{children}</span>
    </span>
  )
}

// Docs, Workbenches use cases: a weekly cron job queries billing tables
// through the Cloud tool (SQL plus a calculator), flags anomalies against
// the prior week and posts to Slack. Figures are illustrative.
const spend = [
  { cluster: 'prod-us-east', cost: '$4,820', share: 100, delta: '+3%' },
  { cluster: 'prod-eu-west', cost: '$3,110', share: 65, delta: '−2%' },
  {
    cluster: 'staging-us',
    cost: '$1,940',
    share: 40,
    delta: '+41%',
    flag: 'Anomaly',
  },
  {
    cluster: 'dev-sandbox',
    cost: '$690',
    share: 14,
    delta: '0%',
    flag: 'Idle 9d',
  },
]

/** FinOps: the weekly cost report job, spend by cluster with flags. */
export function CostReportShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(spend.length + 1, { stepMs: 750 })
  const done = phase > spend.length

  return (
    <div
      aria-hidden="true"
      className="h-full"
    >
      <SnippetStage
        stageRef={ref}
        theme={theme}
        className="h-full"
      >
        <Card className="text-[12px]">
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="Cost report"
            sub={<Schedule>Mondays 09:00 UTC</Schedule>}
            aside={
              done ? (
                <Chip tone="success">Done</Chip>
              ) : (
                <Chip tone="info">
                  <Spinner /> Running
                </Chip>
              )
            }
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            {spend.map((row, i) => {
              const shown = phase > i
              return (
                <div
                  key={row.cluster}
                  className="flex flex-col gap-1.5"
                >
                  <div className="flex min-h-[18px] items-center gap-2">
                    <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
                      {row.cluster}
                    </span>
                    {shown && (
                      <>
                        <span className="font-console-mono shrink-0 text-[11px]">
                          {row.cost}
                        </span>
                        {row.flag ? (
                          <Chip tone="warning">{row.flag}</Chip>
                        ) : (
                          <span
                            className={cn(
                              'font-console-mono w-[30px] shrink-0 text-right text-[11px]',
                              ui.xlight
                            )}
                          >
                            {row.delta}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                  <span
                    className={cn(
                      'relative h-1 overflow-hidden rounded-[2px]',
                      ui.fillTwo
                    )}
                  >
                    <motion.span
                      className={cn(
                        'absolute inset-y-0 left-0 rounded-[2px]',
                        row.flag ? 'bg-(--s-warning)' : 'bg-(--s-action)'
                      )}
                      initial={false}
                      animate={{ width: shown ? `${row.share}%` : '0%' }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                    />
                  </span>
                </div>
              )
            })}
          </div>
          <StatusFooter
            icon={done ? <SlackLogo size={13} /> : <Spinner />}
            status={
              done ? 'Posted to #platform-costs' : 'Querying billing tables'
            }
            strong={done}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

// Docs, coding agent: Stacks in Write mode detect drift in Terraform state
// and open a PR to reconcile the IaC definition; the docs homepage shows it
// as a cron job. Stack names, the change and PR #241 are illustrative.
const driftStacks = [
  { name: 'network-prod', drift: false },
  { name: 'payments-db', drift: true },
  { name: 'eks-prod', drift: false },
]

/** Drift detection: a scheduled check finds drift and opens a fix PR. */
export function DriftCheckShot({ theme = 'light' }: ShotProps) {
  const steps = driftStacks.length + 2 // stacks, the diff, the PR
  const { ref, phase } = useLoopPhase(steps, { stepMs: 850 })
  const diff = phase > driftStacks.length
  const done = phase >= steps

  return (
    <div
      aria-hidden="true"
      className="h-full"
    >
      <SnippetStage
        stageRef={ref}
        theme={theme}
        className="h-full"
      >
        <Card className="text-[12px]">
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="Drift check"
            sub={<Schedule>Every 30 min</Schedule>}
            aside={
              done ? (
                <Chip tone="warning">1 drifted</Chip>
              ) : (
                <Chip tone="info">
                  <Spinner /> Running
                </Chip>
              )
            }
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            {driftStacks.map((stack, i) => {
              const checked = phase > i
              return (
                <div key={stack.name}>
                  <div className="flex items-center gap-2.5">
                    <IconTile>
                      <StackIcon size={12} />
                    </IconTile>
                    <span className="min-w-0 flex-1 truncate">
                      {stack.name}
                    </span>
                    {checked ? (
                      stack.drift ? (
                        <Chip tone="warning">Drift found</Chip>
                      ) : (
                        <span
                          className={cn(
                            'flex items-center gap-1.5 text-[11.5px]',
                            ui.xlight
                          )}
                        >
                          <Check /> No drift
                        </span>
                      )
                    ) : phase === i ? (
                      <Spinner />
                    ) : null}
                  </div>
                  {stack.drift && diff && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                      className={cn(
                        'font-console-mono mt-2 overflow-hidden border px-2.5 py-2 text-[10.5px] leading-relaxed break-all',
                        radius.inner,
                        ui.line,
                        ui.fill
                      )}
                    >
                      <span className={cn('block', ui.xlight)}>
                        aws_db_instance.payments
                      </span>
                      <span className="block text-(--s-danger)">
                        - instance_class db.r6g.large
                      </span>
                      <span className="block text-(--s-success)">
                        + instance_class db.r6g.xlarge
                      </span>
                    </motion.div>
                  )}
                </div>
              )
            })}
          </div>
          <StatusFooter
            icon={done ? <PrOpenIcon size={13} /> : <Spinner />}
            status={
              done
                ? 'PR #241 opened'
                : diff
                  ? 'Opening a PR'
                  : 'Checking stacks'
            }
            strong={done}
            next={done ? 'Review' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}
