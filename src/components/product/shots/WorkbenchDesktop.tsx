'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import {
  AddIcon,
  CheckRoundedIcon,
  CliIcon,
  DropdownArrowIcon,
  KubernetesAltIcon,
  MoreIcon,
  PrOpenIcon,
  WorkbenchIcon,
} from '../consoleIcons'
import {
  ClockIcon,
  GitHubLogo,
  LinearLogo,
  PagerDutyLogo,
  PrometheusLogo,
  SlackLogo,
} from '../integrationLogos'
import { actionButton, radius, type ShotTheme, Spinner, ui } from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'
import { ClaudeMark } from './DevboxesShots'

/*
 * The Workbenches hero: a workbench's Launch tab as it looks in the console
 * (pluralsh/console, workbenches/workbench: WorkbenchTabs, WorkbenchSidePanel,
 * WorkbenchJobCreateInput, WorkbenchLaunchRecentJobs), simplified.
 *
 * The side panel lists tools, webhooks, chatbots and cron schedules; recent
 * jobs are grouped by status, each with its PR, cost and tokens, eval
 * grade, who started it and when.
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
  /** A saved prompt or the cron's name, shown as a chip before the text. */
  tag?: string
  pr?: string
  cost?: string
  tokens?: string
  grade?: number
  /** Who started it: a person's initials, or the workbench itself. */
  by: string | 'workbench'
  date: string
}

const TODAY = 'Dec 11'

const ALERT_JOB: Job = {
  id: 'alert',
  prompt: "I've found the following alert: Flow 500s on demo-prod",
  status: 'Running',
  by: 'workbench',
  date: TODAY,
}
const ALERT_DONE: Partial<Job> = {
  status: 'Successful',
  pr: '#232',
  cost: '$1.27',
  tokens: '1.4M',
  grade: 9,
}

const ASK = 'Rotate the TLS certificates expiring this month in prod-us-east'
const ASK_JOB: Job = {
  id: 'ask',
  prompt: ASK,
  status: 'Running',
  by: 'MK',
  date: TODAY,
}
const ASK_DONE: Partial<Job> = {
  status: 'Successful',
  pr: '#234',
  cost: '$0.36',
  tokens: '1.1M',
  grade: 10,
}

const history: Job[] = [
  {
    id: 'ingress',
    prompt: 'Bump ingress-nginx to 1.12 across all dev clusters',
    status: 'Successful',
    pr: '#229',
    cost: '$0.41',
    tokens: '1.6M',
    grade: 9,
    by: 'MK',
    date: 'Dec 10',
  },
  {
    id: 'cost',
    tag: 'Weekly cost report',
    prompt: 'EKS spend by cluster, flag anything idle for 7+ days',
    status: 'Successful',
    cost: '$0.08',
    tokens: '45K',
    grade: 8,
    by: 'workbench',
    date: 'Dec 7',
  },
  {
    id: 'cache',
    prompt: 'Roll back the cache config change on staging-eu',
    status: 'Failed',
    cost: '$0.52',
    tokens: '640K',
    by: 'JR',
    date: 'Dec 6',
  },
]

/** Earlier jobs in each group, beyond the ones listed. */
const earlier: Record<Status, number> = {
  Running: 0,
  Successful: 96,
  Failed: 3,
}

const tools = [
  { name: 'prom', Logo: PrometheusLogo },
  { name: 'gh', Logo: GitHubLogo },
  { name: 'slack', Logo: SlackLogo },
  { name: 'linear', Logo: LinearLogo },
  { name: 'pd', Logo: PagerDutyLogo },
]

const webhooks = [
  { name: 'grafana alerts', Logo: PrometheusLogo, demo: 'webhook-grafana' },
  { name: 'gh pr reviewer', Logo: GitHubLogo },
  { name: 'linear production', Logo: LinearLogo },
]

const chatbots = ['#platform', '#incidents']

const CAPABILITIES = [
  { name: 'Coding', Icon: CliIcon },
  { name: 'Kubernetes', Icon: KubernetesAltIcon },
]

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
  capabilities: CAPABILITIES.map((c) => c.name),
  jobs: [],
}

const finished: DemoState = {
  ...initial,
  jobs: [
    { ...ASK_JOB, ...ASK_DONE },
    { ...ALERT_JOB, ...ALERT_DONE },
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
    apply: (s) => ({ ...s, draft: '', jobs: [ASK_JOB, ...s.jobs] }),
  },
  { ms: 2200, target: 'job-alert', apply: setJob('alert', ALERT_DONE) },
  { ms: 4200, target: 'job-ask', apply: setJob('ask', ASK_DONE) },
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
      jobs: [
        { id, prompt, status: 'Running', by: 'MK', date: TODAY },
        ...p.jobs,
      ],
    }))
    timers.current.push(
      setTimeout(
        () =>
          setS(
            setJob(id, {
              status: 'Successful',
              cost: '$0.04',
              tokens: '18K',
            })
          ),
        2600
      )
    )
  }

  const side = width >= 860 // tools, webhooks, chatbots and crons
  const cols = width >= 1000 ? 'full' : width >= 600 ? 'some' : 'none'

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive workbench demo"
      section="workbenches"
      crumbs={['all projects', 'workbenches', 'demo-workbench', 'launch']}
      height={side ? 580 : 600}
      className={className}
    >
      {side && <SidePanel firing={s.firing} />}
      <div className="flex min-w-0 flex-1 flex-col">
        <Tabs roomy={width >= 700} />
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-4">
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
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold">Recent jobs</span>
              <span className={cn('text-[11.5px]', ui.xlight)}>
                Last 7 days
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  'ml-auto border px-2.5 py-1 text-[11.5px] font-semibold',
                  radius.inner,
                  ui.line
                )}
              >
                All jobs
              </span>
            </div>
            <JobGroups
              jobs={[...s.jobs, ...history]}
              cols={cols}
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
    <div
      className={cn(
        'flex flex-col gap-2 border-b pb-3.5 last:border-b-0',
        ui.line
      )}
    >
      <div
        className={cn(
          'flex items-center justify-between text-[11.5px]',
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
        'flex w-[200px] shrink-0 flex-col gap-3.5 overflow-y-auto border-r p-4 text-[12px] [scrollbar-width:none]',
        ui.line
      )}
    >
      <PanelGroup title="Tools">
        {tools.map(({ name, Logo }) => (
          <span
            key={name}
            className="flex items-center gap-2"
          >
            <Logo size={11} />
            {name}
          </span>
        ))}
      </PanelGroup>
      <PanelGroup title="Webhooks">
        {webhooks.map(({ name, Logo, demo }) => {
          const live = !!demo && firing
          return (
            <span
              key={name}
              data-demo={demo}
              className={cn(
                '-mx-1.5 flex items-center gap-2 px-1.5 py-0.5 transition-colors',
                radius.chip,
                live && 'bg-(--s-warning-bg) text-(--s-warning)'
              )}
            >
              <Logo size={11} />
              <span className="truncate">{name}</span>
              {live && (
                <span className="ml-auto size-1.5 animate-ping rounded-full bg-(--s-warning)" />
              )}
            </span>
          )
        })}
      </PanelGroup>
      <PanelGroup title="Chatbots">
        {chatbots.map((name) => (
          <span
            key={name}
            className="flex items-center gap-2"
          >
            <SlackLogo size={11} />
            {name}
          </span>
        ))}
      </PanelGroup>
      <PanelGroup title="Cron schedules">
        <span className="font-console-mono flex items-center gap-2 text-[11.5px]">
          <ClockIcon size={11} />0 9 * * 1
        </span>
        <span>
          <SavedPrompt name="Weekly cost report" />
        </span>
        <span className={cn('text-[11.5px] leading-snug', ui.light)}>
          EKS spend by cluster, flag anything idle for 7+ days
        </span>
      </PanelGroup>
    </aside>
  )
}

/** A saved prompt's chip, as in the cron list and job rows. */
function SavedPrompt({ name }: { name: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 border px-1.5 py-px text-[11px] whitespace-nowrap',
        radius.chip,
        ui.line,
        ui.fillTwo
      )}
    >
      <WorkbenchIcon size={11} />
      {name}
    </span>
  )
}

/* ── Tabs ────────────────────────────────────────────────────────────── */

/** WorkbenchTabs, in the console's order. */
const tabLabels = [
  'Launch',
  'Jobs',
  'Devboxes',
  'Monitoring',
  'Files',
  'Issues',
  'Alerts',
  'Evals',
]

function Tabs({ roomy }: { roomy: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex h-11 shrink-0 items-center gap-0.5 border-b px-3',
        ui.line
      )}
    >
      <div className="flex min-w-0 items-center gap-0.5 overflow-hidden">
        {tabLabels.map((label, i) => (
          <span
            key={label}
            className={cn(
              'px-2.5 py-1 text-[12.5px] whitespace-nowrap',
              radius.inner,
              i === 0 ? cn(ui.fillTwo, 'font-semibold') : ui.light
            )}
          >
            {label}
          </span>
        ))}
      </div>
      {roomy && (
        <span className="ml-auto flex shrink-0 items-center gap-1.5 pl-2">
          <span
            className={cn(
              'border px-2.5 py-1 text-[11.5px] font-semibold whitespace-nowrap',
              radius.inner,
              ui.line
            )}
          >
            Edit workbench
          </span>
          <span
            className={cn(
              'flex size-[26px] items-center justify-center border',
              radius.inner,
              ui.line
            )}
          >
            <MoreIcon size={12} />
          </span>
        </span>
      )}
    </div>
  )
}

/* ── Composer ────────────────────────────────────────────────────────── */

function BookmarkIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 2.5h8v11l-4-2.8-4 2.8Z" />
    </svg>
  )
}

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
    'flex h-7 shrink-0 items-center gap-1.5 border px-2 text-[11.5px]',
    radius.inner,
    ui.line
  )
  const ready = s.draft.trim().length > 0
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend()
      }}
      data-demo="composer"
      className={cn(
        'flex flex-col gap-3 border border-(--s-action-line) p-3',
        radius.inner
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
        placeholder="Send a job to your workbench.  Use / for skills and @ to mention clusters, services, stacks or repositories."
        aria-label="Job prompt"
        className="min-w-0 resize-none bg-transparent text-[12.5px] leading-snug outline-none placeholder:text-(--s-faint)"
      />
      <div className="flex min-w-0 items-center gap-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn(pill, 'w-7 justify-center px-0')}
          >
            <AddIcon size={11} />
          </span>
          <span
            aria-label="Model: claude-opus"
            className={pill}
          >
            <ClaudeMark size={11} />
            claude-opus
            <DropdownArrowIcon size={10} />
          </span>
          {CAPABILITIES.filter((c) => s.capabilities.includes(c.name)).map(
            ({ name, Icon }) => (
              <button
                key={name}
                type="button"
                onClick={() => onRemove(name)}
                aria-label={`Remove ${name}`}
                className={cn(pill, 'hover:bg-(--s-fill2)')}
              >
                <Icon size={11} />
                {name}
                <span
                  aria-hidden="true"
                  className={ui.xlight}
                >
                  ×
                </span>
              </button>
            )
          )}
          <span
            aria-hidden="true"
            className={cn(pill, 'w-7 justify-center px-0')}
          >
            <BookmarkIcon />
          </span>
        </div>
        <button
          type="submit"
          data-demo="send"
          aria-label="Send job"
          className={cn(
            'ml-auto flex size-7 shrink-0 items-center justify-center self-end border transition-colors',
            radius.inner,
            ready ? actionButton : cn(ui.line, ui.xlight)
          )}
        >
          ↑
        </button>
      </div>
    </form>
  )
}

/* ── Recent jobs, grouped by status ──────────────────────────────────── */

const groupOrder: Status[] = ['Running', 'Successful', 'Failed']

function StatusGlyph({ status }: { status: Status }) {
  if (status === 'Running') return <Spinner />
  if (status === 'Successful')
    return (
      <span className="text-(--s-success)">
        <CheckRoundedIcon size={13} />
      </span>
    )
  return (
    <svg
      viewBox="0 0 16 16"
      width={13}
      height={13}
      aria-hidden="true"
      className="text-(--s-danger)"
    >
      <circle
        cx="8"
        cy="8"
        r="6.5"
        fill="currentColor"
      />
      <path
        d="m5.8 5.8 4.4 4.4m0-4.4-4.4 4.4"
        stroke="var(--s-card)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

type Cols = 'full' | 'some' | 'none'

function JobGroups({ jobs, cols }: { jobs: Job[]; cols: Cols }) {
  // One flat list with group headers in it, so a job can animate from
  // Running to Successful.
  const rows: ({ kind: 'group'; status: Status; count: number } | Job)[] = []
  for (const status of groupOrder) {
    const inGroup = jobs.filter((j) => j.status === status)
    if (!inGroup.length) continue
    rows.push({
      kind: 'group',
      status,
      count: inGroup.length + earlier[status],
    })
    rows.push(...inGroup)
  }
  return (
    <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
      <AnimatePresence initial={false}>
        {rows.map((row) =>
          'kind' in row ? (
            <motion.li
              key={`group-${row.status}`}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'mt-1 flex h-8 items-center gap-2.5 px-3 text-[12.5px] first:mt-0',
                radius.inner,
                ui.fillTwo
              )}
            >
              <span className={cn('text-[10px]', ui.xlight)}>▾</span>
              <StatusGlyph status={row.status} />
              <span className="font-semibold">{row.status}</span>
              <span className={ui.xlight}>{row.count}</span>
            </motion.li>
          ) : (
            <JobRow
              key={row.id}
              job={row}
              cols={cols}
            />
          )
        )}
      </AnimatePresence>
    </ul>
  )
}

function JobRow({ job, cols }: { job: Job; cols: Cols }) {
  const chip = cn(
    'inline-flex h-[22px] shrink-0 items-center gap-1 border px-1.5 text-[11px] whitespace-nowrap',
    radius.chip,
    ui.line
  )
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      data-demo={`job-${job.id}`}
      className="flex h-9 items-center gap-2 pr-1 pl-3 text-[12.5px]"
    >
      <span className="flex min-w-0 flex-1 items-center gap-1.5">
        {job.tag && <SavedPrompt name={job.tag} />}
        <span className="truncate">{job.prompt}</span>
      </span>
      {job.pr && cols !== 'none' && (
        <span className={chip}>
          <PrOpenIcon size={10} />
          {job.pr}
        </span>
      )}
      {job.cost && cols !== 'none' && (
        <span className={cn(chip, 'font-console-mono')}>
          {job.cost}
          <span className={ui.xlight}>{job.tokens}</span>
        </span>
      )}
      {cols === 'full' && (
        <>
          <span className="flex w-[22px] shrink-0 justify-center">
            {job.grade && (
              <span
                className={cn(
                  'flex size-[22px] items-center justify-center border text-[11px] font-semibold',
                  radius.chip,
                  'border-(--s-success-line) text-(--s-success)'
                )}
              >
                {job.grade}
              </span>
            )}
          </span>
          <span
            className={cn(
              'flex size-[22px] shrink-0 items-center justify-center text-[9.5px] font-semibold',
              radius.chip,
              ui.fillTwo
            )}
          >
            {job.by === 'workbench' ? <WorkbenchIcon size={12} /> : job.by}
          </span>
        </>
      )}
      <span
        className={cn('w-[44px] shrink-0 text-right text-[11.5px]', ui.xlight)}
      >
        {job.date}
      </span>
    </motion.li>
  )
}
