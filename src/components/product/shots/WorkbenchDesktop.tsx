'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import { AddIcon, DropdownArrowIcon, PrOpenIcon } from '../consoleIcons'
import {
  GitHubLogo,
  LinearLogo,
  PrometheusLogo,
  SlackLogo,
} from '../integrationLogos'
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
 * The Workbenches hero: a workbench's Launch tab as it looks in the console
 * (pluralsh/console, workbenches/workbench: WorkbenchTabs, WorkbenchSidePanel,
 * WorkbenchJobCreateInput, WorkbenchLaunchRecentJobs), simplified the way the
 * docs homepage shows it. The side panel lists the workbench's tools,
 * webhooks and cron schedules; the Launch tab has the job composer and
 * recent jobs.
 *
 * The script: the Grafana webhook fires for Flow 500s on demo-prod and a job
 * starts on its own, then someone sends a job from the composer. The alert
 * job finishes with PR #232, the page's running example. Visitors can send
 * their own jobs and remove capabilities.
 *
 * Data is illustrative: demo-workbench, demo-prod and PR #232 follow the
 * Workbenches demo; the other jobs follow the docs homepage.
 */

/* ── Data ────────────────────────────────────────────────────────────── */

type Status = 'Running' | 'Successful' | 'Failed'

type Job = {
  id: string
  prompt: string
  status: Status
  kind?: string
  pr?: string
}

const ALERT_JOB: Job = {
  id: 'alert',
  prompt:
    'Grafana alert: Flow 500s on demo-prod. Find the root cause and fix it',
  status: 'Running',
  kind: 'Alert',
}

const ASK = 'Rotate the TLS certificates expiring this month in prod-us-east'

const history: Job[] = [
  {
    id: 'ingress',
    prompt: 'Bump ingress-nginx to 1.12 across all dev clusters',
    status: 'Successful',
    kind: 'Upgrade',
    pr: '#229',
  },
  {
    id: 'cost',
    prompt: 'Weekly EKS spend by cluster, flag anything idle for 7+ days',
    status: 'Successful',
    kind: 'Cost report',
  },
  {
    id: 'cache',
    prompt: 'Roll back the cache config change on staging-eu',
    status: 'Failed',
  },
]

const tools = [
  { name: 'Prometheus', Logo: PrometheusLogo },
  { name: 'GitHub', Logo: GitHubLogo },
  { name: 'Slack', Logo: SlackLogo },
  { name: 'Linear', Logo: LinearLogo },
]

const webhooks = ['Grafana alerts', 'Failed build', 'Deploy notifications']

const CAPABILITIES = ['Coding', 'Kubernetes', 'Observability']

/* ── State and script ────────────────────────────────────────────────── */

type DemoState = {
  draft: string
  firing: boolean
  capabilities: string[]
  jobs: Job[]
}

const initial: DemoState = {
  draft: '',
  firing: false,
  capabilities: CAPABILITIES,
  jobs: [],
}

const finished: DemoState = {
  ...initial,
  jobs: [
    { id: 'ask', prompt: ASK, status: 'Successful', pr: '#234' },
    { ...ALERT_JOB, status: 'Successful', pr: '#232' },
  ],
}

const setJob =
  (id: string, change: Partial<Job>) =>
  (s: DemoState): DemoState => ({
    ...s,
    jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...change } : j)),
  })

const script: DemoStep<DemoState>[] = [
  { ms: 1600, target: 'webhook-grafana' },
  {
    ms: 1100,
    target: 'webhook-grafana',
    apply: (s) => ({ ...s, firing: true }),
  },
  {
    ms: 1600,
    target: 'job-alert',
    apply: (s) => ({ ...s, firing: false, jobs: [ALERT_JOB, ...s.jobs] }),
  },
  { ms: 1300, target: 'composer' },
  { ms: 1300, target: 'send', apply: (s) => ({ ...s, draft: ASK }) },
  {
    ms: 1600,
    target: 'send',
    press: true,
    apply: (s) => ({
      ...s,
      draft: '',
      jobs: [{ id: 'ask', prompt: ASK, status: 'Running' }, ...s.jobs],
    }),
  },
  {
    ms: 2200,
    target: 'job-alert',
    apply: setJob('alert', { status: 'Successful', pr: '#232' }),
  },
  {
    ms: 4200,
    target: 'job-ask',
    apply: setJob('ask', { status: 'Successful', pr: '#234' }),
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function WorkbenchDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const { s, act, setS, width } = demo
  const reduced = useReducedMotion()

  // Reduced motion: no autoplay, so show the finished story.
  useEffect(() => {
    if (reduced) setS(finished)
  }, [reduced, setS])

  // A visitor's own job finishes a moment later.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const send = () => {
    const prompt = s.draft.trim()
    if (!prompt) return
    const id = `custom-${s.jobs.length}`
    act((p) => ({
      ...p,
      draft: '',
      jobs: [{ id, prompt, status: 'Running' }, ...p.jobs],
    }))
    timers.current.push(
      setTimeout(() => setS(setJob(id, { status: 'Successful' })), 2600)
    )
  }

  const side = width >= 760 // tools, webhooks and crons beside the tab
  const roomy = width >= 560 // job type and PR columns

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive workbench demo"
      section="workbenches"
      crumbs={['workbenches', 'demo-workbench', 'launch']}
      height={width >= 760 ? 500 : 560}
      className={className}
    >
      {side && <SidePanel firing={s.firing} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Tabs jobsDot={s.jobs.length > 0} />
        <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 sm:p-5">
          <Composer
            s={s}
            onDraft={(draft) => act((p) => ({ ...p, draft }))}
            onRemove={(c) =>
              act((p) => ({
                ...p,
                capabilities: p.capabilities.filter((x) => x !== c),
              }))
            }
            onSend={send}
          />
          <section className="flex flex-col gap-2.5">
            <div className="flex items-baseline gap-2">
              <span className="text-[13px] font-semibold">Recent jobs</span>
              <span className={cn('text-[11.5px]', ui.xlight)}>
                Last 7 days
              </span>
            </div>
            <JobList
              jobs={[...s.jobs, ...history]}
              roomy={roomy}
            />
          </section>
        </div>
      </div>
    </ConsoleWindow>
  )
}

/* ── Side panel ──────────────────────────────────────────────────────── */

function PanelGroup({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <div className="flex flex-col gap-1.5">
      <div
        className={cn(
          'flex items-center justify-between text-[11.5px] font-semibold',
          ui.xlight
        )}
      >
        {title}
        <AddIcon size={11} />
      </div>
      {children}
    </div>
  )
}

function SidePanel({ firing }: { firing: boolean }) {
  return (
    <aside
      aria-label="Workbench setup"
      className={cn(
        'flex w-[210px] shrink-0 flex-col gap-5 overflow-y-auto border-r p-4 text-[12px]',
        ui.line
      )}
    >
      <PanelGroup title="Tools">
        {tools.map(({ name, Logo }) => (
          <span
            key={name}
            className="flex items-center gap-2"
          >
            <Logo size={12} />
            <span className={ui.light}>{name}</span>
          </span>
        ))}
      </PanelGroup>
      <PanelGroup title="Webhooks">
        {webhooks.map((name, i) => {
          const live = i === 0 && firing
          return (
            <span
              key={name}
              data-demo={i === 0 ? 'webhook-grafana' : undefined}
              className="flex items-center gap-2"
            >
              <span className="relative flex size-1.5 shrink-0">
                {live && (
                  <span className="absolute inset-0 animate-ping rounded-full bg-(--s-warning)" />
                )}
                <span
                  className={cn(
                    'relative size-1.5 rounded-full transition-colors',
                    live ? 'bg-(--s-warning)' : 'bg-(--s-line-strong)'
                  )}
                />
              </span>
              <span
                className={cn('truncate', live ? 'font-semibold' : ui.light)}
              >
                {name}
              </span>
            </span>
          )
        })}
      </PanelGroup>
      <PanelGroup title="Cron schedules">
        <div
          className={cn(
            'flex flex-col gap-1 border p-2.5',
            radius.inner,
            ui.line,
            ui.fill
          )}
        >
          <span className="font-console-mono text-[11px]">*/5 * * * *</span>
          <span className={cn('text-[11.5px] leading-snug', ui.light)}>
            Check cluster health and open a PR for any services that drifted.
          </span>
        </div>
      </PanelGroup>
    </aside>
  )
}

/* ── Tabs ────────────────────────────────────────────────────────────── */

/** WorkbenchTabs, in the console's order. */
const tabLabels = [
  'Launch',
  'Jobs',
  'Devboxes',
  'Monitoring',
  'Issues',
  'Alerts',
  'Evals',
]

function Tabs({ jobsDot }: { jobsDot: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex h-11 shrink-0 items-center gap-1 overflow-hidden border-b px-3',
        ui.line
      )}
    >
      {tabLabels.map((label, i) => (
        <span
          key={label}
          className={cn(
            'flex items-center gap-1.5 px-2.5 py-1 text-[12.5px] whitespace-nowrap',
            radius.inner,
            i === 0 ? cn(ui.fillTwo, 'font-semibold') : ui.xlight
          )}
        >
          {label}
          {label === 'Jobs' && jobsDot && (
            <span className="size-1.5 rounded-full bg-[#747AF6]" />
          )}
        </span>
      ))}
    </div>
  )
}

/* ── Composer ────────────────────────────────────────────────────────── */

function Composer({
  s,
  onDraft,
  onRemove,
  onSend,
}: {
  s: DemoState
  onDraft: (draft: string) => void
  onRemove: (capability: string) => void
  onSend: () => void
}) {
  const pill = cn(
    'flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11.5px]',
    radius.inner,
    ui.line,
    ui.light
  )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend()
      }}
      data-demo="composer"
      className={cn(
        'flex flex-col gap-3 border p-3 focus-within:border-(--s-action-line)',
        radius.inner,
        ui.line,
        ui.fill
      )}
    >
      <textarea
        value={s.draft}
        rows={2}
        onChange={(e) => onDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            onSend()
          }
        }}
        placeholder="Send a job to your workbench. Use / for skills and @ to mention clusters, services, stacks or repositories"
        aria-label="Job prompt"
        className="min-w-0 resize-none bg-transparent text-[13px] leading-snug outline-none placeholder:text-(--s-faint)"
      />
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span
          aria-hidden="true"
          className={cn(pill, 'px-1.5')}
        >
          <AddIcon size={11} />
        </span>
        <span
          aria-label="Model: claude-opus"
          className={pill}
        >
          claude-opus
          <DropdownArrowIcon size={10} />
        </span>
        {s.capabilities.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onRemove(c)}
            aria-label={`Remove ${c}`}
            className={cn(pill, 'hover:bg-(--s-fill2)')}
          >
            {c}
            <span aria-hidden="true">×</span>
          </button>
        ))}
        <button
          type="submit"
          data-demo="send"
          aria-label="Send job"
          className={cn(
            'ml-auto flex size-7 shrink-0 items-center justify-center',
            radius.inner,
            actionButton
          )}
        >
          ↑
        </button>
      </div>
    </form>
  )
}

/* ── Recent jobs ─────────────────────────────────────────────────────── */

const statusTone = {
  Running: 'info',
  Successful: 'success',
  Failed: 'danger',
} as const

function JobList({ jobs, roomy }: { jobs: Job[]; roomy: boolean }) {
  return (
    <ul
      className={cn(
        'm-0 flex list-none flex-col overflow-hidden border p-0',
        radius.inner,
        ui.line
      )}
    >
      <AnimatePresence initial={false}>
        {jobs.map((job, i) => (
          <motion.li
            key={job.id}
            layout="position"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            data-demo={`job-${job.id}`}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5',
              i > 0 && 'border-t',
              ui.line
            )}
          >
            <Chip
              tone={statusTone[job.status]}
              className="w-[84px] justify-center"
            >
              {job.status === 'Running' && <Spinner />}
              {job.status}
            </Chip>
            <span className="min-w-0 flex-1 truncate text-[12.5px]">
              {job.prompt}
            </span>
            {roomy && (
              <span className="flex w-[84px] shrink-0 justify-end">
                {job.kind && <Chip className="font-normal">{job.kind}</Chip>}
              </span>
            )}
            {roomy && (
              <span className="flex w-[52px] shrink-0 justify-end">
                {job.pr && (
                  <Chip
                    tone="success"
                    className="font-normal"
                  >
                    <PrOpenIcon size={10} />
                    {job.pr}
                  </Chip>
                )}
              </span>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
