'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import {
  AddIcon,
  CliIcon,
  CloseIcon,
  DropdownArrowIcon,
  GearTrainIcon,
  KubernetesAltIcon,
  MoreIcon,
  PrOpenIcon,
  StackIcon,
} from '../consoleIcons'
import { ClockIcon } from '../integrationLogos'
import {
  actionButton,
  AgentAvatar,
  Check,
  Chip,
  doneButton,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'
import { ClaudeMark } from './DevboxesShots'

/*
 * The Plural AI hero: the console's AI area (pluralsh/console,
 * components/ai) with the Plural AI chat panel docked beside it. The page
 * has the console's tabs (Agent runs, Sentinels, Chat threads); the chat
 * panel follows Chatbot (header, thread summary with its resource, grouped
 * tool calls, a PR automation card and the input with its cluster select).
 *
 * The script: someone asks why payments-api is crash looping, Plural AI
 * calls its tools against live state, explains the root cause and offers the
 * fix as a PR, and the PR opens. Visitors can switch tabs and threads, open
 * and collapse the tool calls, ask their own question and create the PR.
 *
 * Data is illustrative and follows the page's snippet shots (AiChatShot,
 * ChatToPrShot, ExplainWithAiShot, SuggestedFixShot, InsightSummaryShot):
 * prod-us-east, payments-api, rds-payments, acme/infra and PR #233 are made up.
 */

/* ── Data ────────────────────────────────────────────────────────────── */

type ResourceKind = 'service' | 'stack' | 'cluster'

type Resource = { kind: ResourceKind; name: string }

type ToolCall = {
  kind: 'k8s' | 'logs' | 'stack'
  title: string
  arg: string
}

type Msg =
  | { from: 'user'; text: string }
  | { from: 'ai'; body: React.ReactNode }
  | { from: 'tools'; calls: ToolCall[] }
  | { from: 'pr' }

type Thread = {
  id: string
  summary: string
  resource: Resource
  time: string
  stale?: boolean
  messages: Msg[]
}

const ASK = 'Why is payments-api crash looping?'
const MAIN = 'payments'

/** Inline code, as the console's chat markdown renders it. */
function Code({ children }: React.PropsWithChildren) {
  return (
    <code
      className={cn(
        'font-console-mono px-1 py-px text-[11.5px] break-words',
        radius.chip,
        ui.fillTwo
      )}
    >
      {children}
    </code>
  )
}

/** Tool calls in the order Plural AI makes them; titles as toolCallTitle shows them. */
const investigation: ToolCall[] = [
  { kind: 'k8s', title: 'service search', arg: 'payments-api' },
  { kind: 'k8s', title: 'pods', arg: 'payments/payments-api-7d9f8c' },
  { kind: 'logs', title: 'fetch logs', arg: 'payments-api' },
  { kind: 'stack', title: 'stack', arg: 'rds-payments' },
]

const fixDiff: { text: string; tone?: 'add' | 'del' }[] = [
  { text: '  env:' },
  { text: '-   DB_HOST: payments-db-v1.internal', tone: 'del' },
  { text: '+   DB_HOST: payments-db-v2.internal', tone: 'add' },
]

const diffTone = {
  add: 'bg-(--s-success-bg) text-(--s-success)',
  del: 'bg-(--s-danger-bg) text-(--s-danger)',
}

const rootCause = (
  <>
    <p className="m-0">
      The pods can’t reach the database. Last night’s Terraform run on{' '}
      <Code>rds-payments</Code> moved it to a new endpoint, but{' '}
      <Code>DB_HOST</Code> for payments-api still points to the old one.
    </p>
    <div className="flex flex-col gap-1">
      <strong className="font-semibold text-(--s-text)">Evidence</strong>
      <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
        <li>
          Pod logs: <Code>lookup payments-db-v1.internal: no such host</Code>,
          14 restarts in 40 minutes
        </li>
        <li>
          Stack output: <Code>endpoint = payments-db-v2.internal</Code>
        </li>
      </ul>
    </div>
    <p className="m-0">Point the service at the new endpoint:</p>
    <div className={cn('overflow-hidden border', radius.inner, ui.line)}>
      <div
        className={cn(
          'font-console-mono truncate border-b px-3 py-1.5 text-[11px]',
          ui.line,
          ui.fill,
          ui.xlight
        )}
      >
        services/payments-api/values.yaml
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
    </div>
  </>
)

const history: Thread[] = [
  {
    id: 'elasticsearch',
    summary: 'Double the size of the elasticsearch cluster',
    resource: { kind: 'service', name: 'elasticsearch' },
    time: '2 hours ago',
    messages: [
      { from: 'user', text: 'Double the size of the elasticsearch cluster' },
      {
        from: 'tools',
        calls: [
          { kind: 'k8s', title: 'service search', arg: 'elasticsearch' },
          { kind: 'k8s', title: 'describe component', arg: 'StatefulSet' },
          { kind: 'stack', title: 'service files', arg: 'acme/infra' },
        ],
      },
      {
        from: 'ai',
        body: (
          <p className="m-0">
            I set <Code>replicas</Code> from 3 to 6 in the elasticsearch values
            and opened PR #231 in acme/infra. The checks pass.
          </p>
        ),
      },
    ],
  },
  {
    id: 'gke-fleet',
    summary: 'Why did the gke-fleet stack fail?',
    resource: { kind: 'stack', name: 'gke-fleet' },
    time: '5 hours ago',
    messages: [
      { from: 'user', text: 'Why did the gke-fleet stack fail?' },
      {
        from: 'tools',
        calls: [
          { kind: 'stack', title: 'stack', arg: 'gke-fleet' },
          { kind: 'logs', title: 'fetch logs', arg: 'run 4f2a' },
        ],
      },
      {
        from: 'ai',
        body: (
          <p className="m-0">
            The apply stopped because the new node pool asks for more CPUs than
            the project’s quota in us-central1 allows. Request a quota increase,
            or lower <Code>node_count</Code> from 6 to 4.
          </p>
        ),
      },
    ],
  },
  {
    id: 'ingress',
    summary: 'ingress-nginx is stuck in Pending',
    resource: { kind: 'service', name: 'ingress-nginx' },
    time: '2 days ago',
    stale: true,
    messages: [
      { from: 'user', text: 'Why is ingress-nginx stuck in Pending?' },
      {
        from: 'tools',
        calls: [
          { kind: 'k8s', title: 'pods', arg: 'ingress-nginx' },
          { kind: 'k8s', title: 'describe component', arg: 'Service' },
        ],
      },
      {
        from: 'ai',
        body: (
          <p className="m-0">
            The cloud load balancer can’t be created: the account is at its load
            balancer quota. Raise the quota or reuse an existing load balancer.
          </p>
        ),
      },
    ],
  },
  {
    id: 'ec2',
    summary: 'Fix the invalid instance type in ec2-workers',
    resource: { kind: 'stack', name: 'ec2-workers' },
    time: '3 days ago',
    stale: true,
    messages: [
      { from: 'user', text: 'Fix the invalid instance type in ec2-workers' },
      {
        from: 'ai',
        body: (
          <p className="m-0">
            <Code>t3.mega</Code> isn’t an EC2 instance type. I changed it to{' '}
            <Code>t3.large</Code> in <Code>ec2-workers/main.tf</Code> and opened
            PR #230.
          </p>
        ),
      },
    ],
  },
]

const examplePrompts = [
  ASK,
  'There are alerts firing, can you list and explain them?',
  'Query the error logs on the prod cluster.',
]

type RunStatus = 'Running' | 'Successful' | 'Failed'

const agentRuns: {
  prompt: string
  pr?: string
  mode: 'Write' | 'Analyze'
  status: RunStatus
}[] = [
  {
    prompt: 'Upgrade cert-manager to 1.16 on prod-us-east',
    mode: 'Write',
    status: 'Running',
  },
  {
    prompt: 'Bump the payments-api memory limit to 1Gi',
    pr: '#229',
    mode: 'Write',
    status: 'Successful',
  },
  {
    prompt: 'Find why checkout p99 latency doubled after the last deploy',
    mode: 'Analyze',
    status: 'Successful',
  },
  {
    prompt: 'Rotate the registry pull secret in staging',
    mode: 'Write',
    status: 'Failed',
  },
]

const runTone = {
  Running: 'neutral',
  Successful: 'success',
  Failed: 'danger',
} as const

type SentinelStatus = 'Success' | 'Failed' | 'Pending'

const sentinels: {
  name: string
  checks: string[]
  lastRun: string
  status: SentinelStatus
}[] = [
  {
    name: 'payments-smoke',
    checks: ['Kubernetes', 'Logs'],
    lastRun: '12 min ago',
    status: 'Failed',
  },
  {
    name: 'checkout-e2e',
    checks: ['Integration test'],
    lastRun: '1 hour ago',
    status: 'Success',
  },
  {
    name: 'ingress-health',
    checks: ['Kubernetes'],
    lastRun: '3 hours ago',
    status: 'Success',
  },
  {
    name: 'nightly-upgrade-check',
    checks: ['Logs'],
    lastRun: '--',
    status: 'Pending',
  },
]

const sentinelTone = {
  Success: 'success',
  Failed: 'danger',
  Pending: 'neutral',
} as const

/* ── State and script ────────────────────────────────────────────────── */

type Tab = 'agent-runs' | 'sentinels' | 'threads'
type Pr = 'none' | 'creating' | 'open'

type DemoState = {
  tab: Tab
  /** Open thread; null is a new chat. */
  thread: string | null
  /** Narrow windows show the chat or the thread list. */
  view: 'chat' | 'list'
  draft: string
  asked: boolean
  tools: number
  answered: boolean
  pr: Pr
  open: Record<string, boolean>
  custom: Thread[]
  extra: Record<string, Msg[]>
  typing: boolean
}

const initial: DemoState = {
  tab: 'threads',
  thread: null,
  view: 'chat',
  draft: '',
  asked: false,
  tools: 0,
  answered: false,
  pr: 'none',
  open: { [MAIN]: true },
  custom: [],
  extra: {},
  typing: false,
}

const finished: DemoState = {
  ...initial,
  thread: MAIN,
  asked: true,
  tools: investigation.length,
  answered: true,
  pr: 'open',
}

const ask = (s: DemoState): DemoState => ({
  ...s,
  thread: MAIN,
  view: 'chat',
  draft: '',
  asked: true,
  tools: 0,
  answered: false,
  pr: 'none',
})

const script: DemoStep<DemoState>[] = [
  { ms: 2000, target: 'composer' },
  { ms: 1300, target: 'send', apply: (s) => ({ ...s, draft: ASK }) },
  { ms: 1100, target: 'send', press: true, apply: ask },
  { ms: 1000, apply: (s) => ({ ...s, tools: 2 }) },
  { ms: 1100, apply: (s) => ({ ...s, tools: investigation.length }) },
  {
    ms: 1900,
    target: 'create-pr',
    apply: (s) => ({ ...s, answered: true }),
  },
  {
    ms: 1000,
    target: 'create-pr',
    press: true,
    apply: (s) => ({ ...s, pr: 'creating' }),
  },
  { ms: 4800, target: 'create-pr', apply: (s) => ({ ...s, pr: 'open' }) },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function AiDesktop({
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

  // Replies that arrive after a visitor's own input.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (ms: number, change: (s: DemoState) => DemoState) => {
    timers.current.push(setTimeout(() => setS(change), ms))
  }

  const full = width >= 960 // page and chat panel side by side
  const mid = width >= 640 // compact thread list beside the chat

  const threads: Thread[] = [
    ...s.custom,
    ...(s.asked
      ? [
          {
            id: MAIN,
            summary: ASK,
            resource: { kind: 'service', name: 'payments-api' } as Resource,
            time: 'Just now',
            messages: [],
          },
        ]
      : []),
    ...history,
  ]

  const runStory = () => {
    act(ask)
    later(1000, (p) => ({ ...p, tools: 2 }))
    later(2100, (p) => ({ ...p, tools: investigation.length }))
    later(2900, (p) => ({ ...p, answered: true }))
  }

  const send = (text: string) => {
    const t = text.trim()
    if (!t) return
    if (t === ASK && !s.asked) {
      runStory()
      return
    }
    const reply: Msg = {
      from: 'ai',
      body: (
        <p className="m-0">
          I’ll check that against live state on prod-us-east and reply here with
          what I find.
        </p>
      ),
    }
    if (s.thread === null) {
      const id = `custom-${s.custom.length}`
      act((p) => ({
        ...p,
        draft: '',
        typing: true,
        thread: id,
        custom: [
          {
            id,
            summary: t,
            resource: { kind: 'cluster', name: 'prod-us-east' },
            time: 'Just now',
            messages: [{ from: 'user', text: t }],
          },
          ...p.custom,
        ],
      }))
      later(900, (p) => ({
        ...p,
        typing: false,
        extra: { ...p.extra, [id]: [reply] },
      }))
      return
    }
    const id = s.thread
    act((p) => ({
      ...p,
      draft: '',
      typing: true,
      extra: {
        ...p.extra,
        [id]: [...(p.extra[id] ?? []), { from: 'user', text: t }],
      },
    }))
    later(900, (p) => ({
      ...p,
      typing: false,
      extra: { ...p.extra, [id]: [...(p.extra[id] ?? []), reply] },
    }))
  }

  const createPr = () => {
    act((p) => ({ ...p, pr: 'creating' }))
    later(1100, (p) => ({ ...p, pr: 'open' }))
  }

  const openThread = (id: string) =>
    act((p) => ({ ...p, thread: id, view: 'chat', draft: '' }))

  const chat = (
    <ChatPanel
      s={s}
      threads={threads}
      narrow={!mid}
      onDraft={(draft) => act((p) => ({ ...p, draft }))}
      onSend={send}
      onNew={() =>
        act((p) => ({ ...p, thread: null, view: 'chat', draft: '' }))
      }
      onHistory={() => act((p) => ({ ...p, tab: 'threads', view: 'list' }))}
      onToggleTools={(id) =>
        act((p) => ({ ...p, open: { ...p.open, [id]: !p.open[id] } }))
      }
      onCreatePr={createPr}
    />
  )

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive Plural AI demo"
      section="ai"
      crumbs={['plural ai', 'threads']}
      height={600}
      className={className}
    >
      {full ? (
        <>
          <AiPage
            s={s}
            threads={threads}
            onTab={(tab) => act((p) => ({ ...p, tab }))}
            onOpen={openThread}
          />
          <div className={cn('flex w-[46%] shrink-0 border-l', ui.line)}>
            {chat}
          </div>
        </>
      ) : mid ? (
        <>
          <div
            className={cn('flex w-[230px] shrink-0 flex-col border-r', ui.line)}
          >
            <span
              className={cn(
                'flex h-11 shrink-0 items-center border-b px-4 text-[12px] font-semibold',
                ui.line
              )}
            >
              Chat threads
            </span>
            <ThreadList
              threads={threads}
              active={s.thread}
              compact
              onOpen={openThread}
            />
          </div>
          {chat}
        </>
      ) : s.view === 'list' ? (
        <div className="flex min-w-0 flex-1 flex-col">
          <span
            className={cn(
              'flex h-11 shrink-0 items-center gap-2 border-b px-4 text-[12px] font-semibold',
              ui.line
            )}
          >
            Chat threads
            <button
              type="button"
              onClick={() => act((p) => ({ ...p, view: 'chat' }))}
              className={cn(
                'ml-auto px-2 py-1 text-[12px] font-semibold',
                radius.inner,
                actionButton
              )}
            >
              Back to chat
            </button>
          </span>
          <ThreadList
            threads={threads}
            active={s.thread}
            compact
            onOpen={openThread}
          />
        </div>
      ) : (
        chat
      )}
    </ConsoleWindow>
  )
}

/* ── Page: tabs and tables ───────────────────────────────────────────── */

const tabs: { id: Tab; label: string }[] = [
  { id: 'agent-runs', label: 'Agent runs' },
  { id: 'sentinels', label: 'Sentinels' },
  { id: 'threads', label: 'Chat threads' },
]

function AiPage({
  s,
  threads,
  onTab,
  onOpen,
}: {
  s: DemoState
  threads: Thread[]
  onTab: (tab: Tab) => void
  onOpen: (id: string) => void
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label="Plural AI"
        className={cn(
          'flex h-11 shrink-0 items-center gap-1 border-b px-3',
          ui.line
        )}
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={s.tab === t.id}
            onClick={() => onTab(t.id)}
            className={cn(
              'px-2.5 py-1 text-[12.5px] whitespace-nowrap transition-colors hover:text-(--s-text)',
              radius.inner,
              s.tab === t.id
                ? cn(ui.fillTwo, 'font-semibold text-(--s-text)')
                : ui.xlight
            )}
          >
            {t.label}
          </button>
        ))}
        <span
          aria-hidden="true"
          className={cn(
            'ml-auto flex size-7 items-center justify-center border',
            radius.inner,
            ui.line,
            ui.xlight
          )}
        >
          <GearTrainIcon size={13} />
        </span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col p-4">
        <div
          className={cn(
            'flex min-h-0 flex-1 flex-col overflow-hidden border',
            radius.card,
            ui.line
          )}
        >
          {s.tab === 'threads' ? (
            <ThreadList
              threads={threads}
              active={s.thread}
              onOpen={onOpen}
            />
          ) : s.tab === 'agent-runs' ? (
            <AgentRuns />
          ) : (
            <Sentinels />
          )}
        </div>
      </div>
    </div>
  )
}

function ChatIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 3.5h11v7.5H7l-3 2.5V11H2.5Z" />
    </svg>
  )
}

function ResourceIcon({
  kind,
  size = 11,
}: {
  kind: ResourceKind
  size?: number
}) {
  return kind === 'stack' ? (
    <StackIcon size={size} />
  ) : (
    <KubernetesAltIcon size={size} />
  )
}

function ResourceLink({ resource }: { resource: Resource }) {
  return (
    <span
      className={cn(
        'flex min-w-0 items-center gap-1.5 text-[11.5px]',
        ui.xlight
      )}
    >
      <span className="flex shrink-0">
        <ResourceIcon kind={resource.kind} />
      </span>
      <span className="truncate">{resource.name}</span>
    </span>
  )
}

const statusColumn = 'w-[56px] justify-center'

function ThreadList({
  threads,
  active,
  compact,
  onOpen,
}: {
  threads: Thread[]
  active: string | null
  compact?: boolean
  onOpen: (id: string) => void
}) {
  return (
    <ul className="m-0 flex min-h-0 flex-1 list-none flex-col overflow-y-auto p-0">
      <AnimatePresence initial={false}>
        {threads.map((t, i) => (
          <motion.li
            key={t.id}
            layout="position"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className={cn(i > 0 && 'border-t', ui.line)}
          >
            <button
              type="button"
              onClick={() => onOpen(t.id)}
              aria-current={active === t.id ? 'true' : undefined}
              className={cn(
                'flex w-full items-center gap-3 text-left transition-colors hover:bg-(--s-fill)',
                compact ? 'px-3 py-2.5' : 'px-4 py-3',
                active === t.id && ui.fill
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center border',
                  radius.inner,
                  ui.line,
                  t.stale ? ui.xlight : 'text-(--s-text)',
                  compact && 'hidden'
                )}
              >
                <ChatIcon />
              </span>
              <span
                className={cn(
                  'flex min-w-0 flex-1 flex-col gap-0.5',
                  t.stale && 'opacity-60'
                )}
              >
                <span className="truncate text-[12.5px] font-semibold">
                  {t.summary}
                </span>
                <span className="flex min-w-0 items-center gap-2">
                  <ResourceLink resource={t.resource} />
                  {compact && (
                    <span
                      className={cn(
                        'shrink-0 text-[11px] whitespace-nowrap',
                        ui.xlight
                      )}
                    >
                      {t.time}
                    </span>
                  )}
                </span>
              </span>
              {!compact && (
                <>
                  <span
                    className={cn(
                      'shrink-0 text-[12px] whitespace-nowrap',
                      ui.xlight,
                      t.stale && 'opacity-60'
                    )}
                  >
                    {t.time}
                  </span>
                  <Chip
                    tone={t.stale ? 'neutral' : 'success'}
                    className={statusColumn}
                  >
                    {t.stale ? 'Stale' : 'Active'}
                  </Chip>
                  <span
                    aria-hidden="true"
                    className={cn('flex shrink-0', ui.xlight)}
                  >
                    <MoreIcon size={14} />
                  </span>
                </>
              )}
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

function AgentRuns() {
  return (
    <ul className="m-0 flex min-h-0 flex-1 list-none flex-col overflow-y-auto p-0">
      {agentRuns.map((run, i) => (
        <li
          key={run.prompt}
          className={cn(
            'flex items-center gap-3 px-4 py-3',
            i > 0 && 'border-t',
            ui.line
          )}
        >
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center border',
              radius.inner,
              ui.line
            )}
          >
            <ClaudeMark size={13} />
          </span>
          <span className="min-w-0 flex-1 truncate text-[12.5px]">
            {run.prompt}
          </span>
          {run.pr && (
            <span
              className={cn(
                'flex shrink-0 items-center gap-1 border px-1.5 py-px text-[11px]',
                radius.chip,
                ui.line,
                ui.light
              )}
            >
              <PrOpenIcon size={10} />
              {run.pr}
            </span>
          )}
          <Chip
            tone="info"
            className="w-[60px] justify-center"
          >
            {run.mode}
          </Chip>
          <Chip
            tone={runTone[run.status]}
            className="w-[84px] justify-center"
          >
            {run.status === 'Running' && <Spinner />}
            {run.status}
          </Chip>
        </li>
      ))}
    </ul>
  )
}

function Sentinels() {
  const head = cn('text-[11.5px] font-semibold', ui.xlight)
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div
        className={cn(
          'grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_80px_72px] items-center gap-3 border-b px-4 py-2',
          ui.line,
          ui.fill
        )}
      >
        <span className={head}>Name</span>
        <span className={head}>Checks</span>
        <span className={head}>Last run</span>
        <span className={head}>Run status</span>
      </div>
      {sentinels.map((row, i) => (
        <div
          key={row.name}
          className={cn(
            'grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_80px_72px] items-center gap-3 px-4 py-3',
            i > 0 && 'border-t',
            ui.line
          )}
        >
          <span className="truncate text-[12.5px] font-semibold">
            {row.name}
          </span>
          <span className="flex min-w-0 gap-1 overflow-hidden">
            {row.checks.map((c) => (
              <Chip key={c}>{c}</Chip>
            ))}
          </span>
          <span className={cn('truncate text-[12px]', ui.xlight)}>
            {row.lastRun}
          </span>
          <Chip
            tone={sentinelTone[row.status]}
            className="w-[72px] justify-center"
          >
            {row.status === 'Pending' && <Spinner />}
            {row.status}
          </Chip>
        </div>
      ))}
    </div>
  )
}

/* ── Chat panel ──────────────────────────────────────────────────────── */

const iconButton = cn(
  'flex size-7 shrink-0 items-center justify-center transition-colors hover:bg-(--s-fill2)',
  radius.inner,
  ui.xlight
)

function ChatPanel({
  s,
  threads,
  narrow,
  onDraft,
  onSend,
  onNew,
  onHistory,
  onToggleTools,
  onCreatePr,
}: {
  s: DemoState
  threads: Thread[]
  narrow: boolean
  onDraft: (draft: string) => void
  onSend: (text: string) => void
  onNew: () => void
  onHistory: () => void
  onToggleTools: (id: string) => void
  onCreatePr: () => void
}) {
  const thread = threads.find((t) => t.id === s.thread) ?? null
  const isMain = thread?.id === MAIN

  const messages: Msg[] = isMain
    ? [
        { from: 'user', text: ASK },
        { from: 'tools', calls: investigation.slice(0, s.tools + 1) },
        ...(s.answered
          ? ([{ from: 'ai', body: rootCause }, { from: 'pr' }] as Msg[])
          : []),
      ]
    : (thread?.messages ?? [])
  const all = [...messages, ...(thread ? (s.extra[thread.id] ?? []) : [])]
  const working = (isMain && !s.answered) || s.typing

  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
  }, [all.length, s.tools, s.typing, s.thread, s.pr])

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      {/* Header: "Plural AI" and its icon buttons */}
      <div
        className={cn(
          'flex h-11 shrink-0 items-center gap-1 border-b pr-2 pl-4',
          ui.line
        )}
      >
        <span className={cn('flex-1 font-semibold', ui.light)}>Plural AI</span>
        <button
          type="button"
          onClick={onNew}
          aria-label="Start a new chat"
          title="Start a new chat"
          className={iconButton}
        >
          <AddIcon size={13} />
        </button>
        <button
          type="button"
          onClick={onHistory}
          aria-label="View chat threads"
          title="View chat threads"
          className={cn(iconButton, !narrow && 'hidden')}
        >
          <ClockIcon size={13} />
        </button>
        <span
          aria-hidden="true"
          className={iconButton}
        >
          <MoreIcon size={14} />
        </span>
        <span
          aria-hidden="true"
          className={cn(iconButton, narrow && 'hidden')}
        >
          <CloseIcon size={12} />
        </span>
      </div>

      {/* Subheader: thread summary, its resource, and the session type */}
      <div
        className={cn(
          'flex h-12 shrink-0 items-center gap-3 border-b px-4',
          ui.line
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[12.5px] font-semibold">
            {thread?.summary ?? 'New chat with Plural AI'}
          </span>
          {thread && <ResourceLink resource={thread.resource} />}
        </span>
        <span
          className={cn(
            'flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11.5px]',
            radius.inner,
            ui.line,
            ui.light
          )}
        >
          Chat
          <DropdownArrowIcon size={10} />
        </span>
      </div>

      {/* Messages */}
      <div
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-4 py-4 text-[13px] leading-[1.6]"
      >
        {!thread ? (
          <EmptyChat onPrompt={onSend} />
        ) : (
          all.map((m, i) => {
            const key = `${thread.id}-${i}`
            if (m.from === 'user')
              return (
                <motion.p
                  key={key}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    'm-0 ml-8 self-end border px-3 py-2 leading-snug',
                    radius.card,
                    ui.line,
                    ui.fillTwo
                  )}
                >
                  {m.text}
                </motion.p>
              )
            if (m.from === 'tools')
              return (
                <ToolGroup
                  key={key}
                  calls={m.calls}
                  done={isMain ? s.tools : m.calls.length}
                  open={!!s.open[thread.id]}
                  onToggle={() => onToggleTools(thread.id)}
                />
              )
            if (m.from === 'pr')
              return (
                <PrCall
                  key={key}
                  pr={s.pr}
                  onCreate={onCreatePr}
                />
              )
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={cn('flex min-w-0 flex-col gap-2.5', ui.light)}
              >
                {m.body}
              </motion.div>
            )
          })
        )}
        {thread && working && (
          <span
            className={cn('flex items-center gap-2 text-[12px]', ui.xlight)}
          >
            <Spinner /> Thinking
          </span>
        )}
      </div>

      <Composer
        draft={s.draft}
        busy={working}
        onDraft={onDraft}
        onSend={onSend}
      />
    </div>
  )
}

function EmptyChat({ onPrompt }: { onPrompt: (text: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2 text-center">
      <AgentAvatar size={32} />
      <span className="font-semibold">
        Ask Plural AI about your infrastructure
      </span>
      <span
        className={cn('max-w-[300px] text-[12px] leading-[1.5]', ui.xlight)}
      >
        It reads live cluster, service and stack state before it answers.
      </span>
      <div className="mt-1 flex w-full max-w-[340px] flex-col gap-1.5">
        {examplePrompts.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPrompt(p)}
            className={cn(
              'truncate border px-3 py-1.5 text-left text-[12px] transition-colors hover:bg-(--s-fill2)',
              radius.inner,
              ui.line,
              ui.fill,
              ui.light
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

function ToolKindIcon({ kind }: { kind: ToolCall['kind'] }) {
  return kind === 'stack' ? (
    <StackIcon size={12} />
  ) : kind === 'logs' ? (
    <CliIcon size={12} />
  ) : (
    <KubernetesAltIcon size={12} />
  )
}

/**
 * Consecutive tool calls, grouped as the console does
 * (ChatToolCallGroup): an accordion headed "N tool calls", and the latest
 * call shown while it runs.
 */
function ToolGroup({
  calls,
  done,
  open,
  onToggle,
}: {
  calls: ToolCall[]
  done: number
  open: boolean
  onToggle: () => void
}) {
  const finished = Math.min(done, calls.length)
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-1.5"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          'flex items-center gap-1.5 self-start text-[12px] transition-colors hover:text-(--s-text)',
          ui.xlight
        )}
      >
        {finished} tool {finished === 1 ? 'call' : 'calls'}
        <DropdownArrowIcon
          size={10}
          className={cn('transition-transform', !open && '-rotate-90')}
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'm-0 flex list-none flex-col overflow-hidden border-l p-0 pl-3',
              ui.line
            )}
          >
            {calls.map((c, i) => {
              const pending = i >= done
              return (
                <motion.li
                  key={`${c.title}-${c.arg}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex min-w-0 items-center gap-2 py-1 text-[12px]"
                >
                  <span className="flex size-3.5 shrink-0 items-center justify-center">
                    {pending ? <Spinner /> : <Check />}
                  </span>
                  <span className={cn('flex shrink-0', ui.xlight)}>
                    <ToolKindIcon kind={c.kind} />
                  </span>
                  <span className={cn('shrink-0 whitespace-nowrap', ui.xlight)}>
                    {pending ? 'Calling' : 'Called'}
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-(--s-light)">
                    {c.title}
                  </span>
                  <span
                    className={cn(
                      'font-console-mono min-w-0 truncate text-[11px]',
                      ui.xlight
                    )}
                  >
                    {c.arg}
                  </span>
                </motion.li>
              )
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/** The PR automation card the chat offers (ChatMessageContent, PrCallContent). */
function PrCall({ pr, onCreate }: { pr: Pr; onCreate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2.5 border p-3',
        radius.card,
        ui.line,
        ui.fill
      )}
    >
      <span className="flex min-w-0 flex-1 basis-[180px] items-center gap-2.5">
        <AgentAvatar size={28} />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[12.5px] font-semibold">
            Update payments-api values
          </span>
          <span className={cn('truncate text-[11.5px]', ui.xlight)}>
            {pr === 'open' ? 'PR #233 opened in acme/infra' : 'PR automation'}
          </span>
        </span>
      </span>
      {pr === 'open' ? (
        <span
          data-demo="create-pr"
          className={cn(
            'flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap',
            radius.inner,
            doneButton
          )}
        >
          <PrOpenIcon size={12} />
          View PR
        </span>
      ) : (
        <button
          type="button"
          data-demo="create-pr"
          onClick={onCreate}
          disabled={pr === 'creating'}
          className={cn(
            'flex shrink-0 items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap transition-colors',
            radius.inner,
            actionButton
          )}
        >
          {pr === 'creating' ? <Spinner /> : <PrOpenIcon size={12} />}
          {pr === 'creating' ? 'Creating PR' : 'Create PR'}
        </button>
      )}
    </motion.div>
  )
}

function Composer({
  draft,
  busy,
  onDraft,
  onSend,
}: {
  draft: string
  busy: boolean
  onDraft: (draft: string) => void
  onSend: (text: string) => void
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend(draft)
      }}
      className="shrink-0 px-4 pb-4"
    >
      <div
        data-demo="composer"
        className={cn(
          'flex flex-col gap-2.5 border p-3 focus-within:border-(--s-action-line)',
          radius.card,
          ui.line,
          ui.fill
        )}
      >
        <input
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          placeholder="Start typing..."
          aria-label="Message Plural AI"
          className="min-w-0 bg-transparent text-[13px] outline-none placeholder:text-(--s-faint)"
        />
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={cn(
              'flex min-w-0 items-center gap-1.5 border px-2 py-1 text-[11.5px]',
              radius.inner,
              ui.line,
              ui.light
            )}
          >
            <span className="flex shrink-0">
              <KubernetesAltIcon size={11} />
            </span>
            <span className="truncate">prod-us-east</span>
            <span className="flex shrink-0">
              <DropdownArrowIcon size={10} />
            </span>
          </span>
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {busy && <Spinner />}
            <button
              type="submit"
              data-demo="send"
              aria-label="Send"
              className={cn(
                'flex size-7 items-center justify-center',
                radius.inner,
                actionButton
              )}
            >
              ↑
            </button>
          </span>
        </div>
      </div>
    </form>
  )
}
