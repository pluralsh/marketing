'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import { DropdownArrowIcon, GearTrainIcon, PrOpenIcon } from '../consoleIcons'
import {
  actionButton,
  Check,
  Chip,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'
import { ClaudeMark } from './DevboxesShots'

/*
 * The Plural AI hero: the console's Agent runs page (pluralsh/console,
 * components/ai/agent-runs/AIAgentRuns). The page has two tabs, Agent runs
 * and Sentinels (Chat threads only shows on legacy setups, so it's left out).
 * The prompt section follows AIAgentRunInput (runtime, mode, repository,
 * Babysit and Approval required in Write mode) and the example cards; the
 * list follows agentRunsCols (runtime, prompt, usage, PR, mode chip, status
 * icon, caret).
 *
 * The script: someone asks a question as an Analyze run, which answers it,
 * then asks for a change as a Write run with approval required. That run
 * waits for approval and opens a PR. Visitors can type their own prompt,
 * pick a mode, tick the options, use an example and switch tabs.
 *
 * Data is illustrative: prod-us-east, payments-api, acme/infra and the PR
 * numbers are made up.
 */

/* ── Data ────────────────────────────────────────────────────────────── */

type Mode = 'Write' | 'Analyze' | 'Review'
const modes: Mode[] = ['Write', 'Analyze', 'Review']

type Status = 'Running' | 'PendingApproval' | 'Successful' | 'Failed'

type Run = {
  id: string
  prompt: string
  mode: Mode
  status: Status
  cost?: string
  tokens?: string
  pr?: { number: string; merged?: boolean }
}

const REPO = 'acme/infra'
const ASK = 'Why is payments-api crash looping on prod-us-east?'
const CHANGE = 'Raise the payments-api memory limit to 1Gi on prod-us-east'

/** AIExampleCard agentRunExamples, with this demo's names. */
const examples = [
  {
    title: 'Double the size of Grafana DB',
    prompt: 'Double the size of Grafana DB',
  },
  {
    title: 'Use m5.large node type',
    prompt: 'Use m5.large node type for the prod-us-east cluster',
  },
  {
    title: 'Add a node label selector',
    prompt:
      'Add a “platform.plural.sh/role: metrics” node label selector to the Grafana DB',
  },
]

const history: Run[] = [
  {
    id: 'cert-manager',
    prompt: 'Upgrade cert-manager to 1.16 on prod-us-east',
    mode: 'Write',
    status: 'Running',
    cost: '$0.12',
    tokens: '41k',
  },
  {
    id: 'checkout-latency',
    prompt: 'Find why checkout p99 latency doubled after the last deploy',
    mode: 'Analyze',
    status: 'Successful',
    cost: '$0.21',
    tokens: '76k',
  },
  {
    id: 'memory',
    prompt: 'Right-size requests for the reporting workers in staging',
    mode: 'Write',
    status: 'Successful',
    cost: '$0.38',
    tokens: '118k',
    pr: { number: '#229', merged: true },
  },
  {
    id: 'pull-secret',
    prompt: 'Rotate the registry pull secret in staging',
    mode: 'Write',
    status: 'Failed',
    cost: '$0.09',
    tokens: '27k',
  },
]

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

type Tab = 'agent-runs' | 'sentinels'

type DemoState = {
  tab: Tab
  draft: string
  mode: Mode
  babysit: boolean
  approval: boolean
  runs: Run[]
}

const initial: DemoState = {
  tab: 'agent-runs',
  draft: '',
  mode: 'Analyze',
  babysit: false,
  approval: false,
  runs: [],
}

const askRun: Run = {
  id: 'ask',
  prompt: ASK,
  mode: 'Analyze',
  status: 'Successful',
  cost: '$0.17',
  tokens: '58k',
}

const changeRun: Run = {
  id: 'change',
  prompt: CHANGE,
  mode: 'Write',
  status: 'Successful',
  cost: '$0.24',
  tokens: '83k',
  pr: { number: '#233' },
}

const finished: DemoState = {
  ...initial,
  mode: 'Write',
  approval: true,
  runs: [changeRun, askRun],
}

const setRun =
  (id: string, change: Partial<Run>) =>
  (s: DemoState): DemoState => ({
    ...s,
    runs: s.runs.map((r) => (r.id === id ? { ...r, ...change } : r)),
  })

const submit =
  (run: Run) =>
  (s: DemoState): DemoState => ({
    ...s,
    draft: '',
    runs: [
      { ...run, status: 'Running', cost: undefined, pr: undefined },
      ...s.runs,
    ],
  })

const script: DemoStep<DemoState>[] = [
  { ms: 1800, target: 'prompt' },
  { ms: 1300, target: 'send', apply: (s) => ({ ...s, draft: ASK }) },
  { ms: 1500, target: 'send', press: true, apply: submit(askRun) },
  {
    ms: 1800,
    target: 'run-ask',
    apply: setRun('ask', { status: 'Successful', cost: askRun.cost }),
  },
  {
    ms: 1100,
    target: 'mode',
    press: true,
    apply: (s) => ({ ...s, mode: 'Write' }),
  },
  { ms: 1300, target: 'approval', apply: (s) => ({ ...s, draft: CHANGE }) },
  {
    ms: 1000,
    target: 'approval',
    press: true,
    apply: (s) => ({ ...s, approval: true }),
  },
  { ms: 1500, target: 'send', press: true, apply: submit(changeRun) },
  {
    ms: 1800,
    target: 'run-change',
    apply: setRun('change', { status: 'PendingApproval' }),
  },
  {
    ms: 4500,
    target: 'run-change',
    apply: setRun('change', {
      status: 'Successful',
      cost: changeRun.cost,
      pr: changeRun.pr,
    }),
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function AgentRunsDesktop({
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

  // If a visitor takes over mid-script, the scripted runs still finish:
  // each one in flight moves to its next state as the script would have.
  // A run waiting for approval, the visitor's own included, is approved the
  // way the scripted one is, so it never waits forever.
  useEffect(() => {
    if (demo.auto) return
    const next = s.runs.flatMap((r) =>
      r.id === askRun.id && r.status === 'Running'
        ? [setRun(r.id, { status: 'Successful', cost: askRun.cost })]
        : r.id === changeRun.id && r.status === 'Running'
          ? [setRun(r.id, { status: 'PendingApproval' })]
          : r.status === 'PendingApproval'
            ? [
                setRun(
                  r.id,
                  r.id === changeRun.id
                    ? {
                        status: 'Successful',
                        cost: changeRun.cost,
                        pr: changeRun.pr,
                      }
                    : { status: 'Successful', cost: '$0.14' }
                ),
              ]
            : []
    )
    if (next.length === 0) return
    const timer = setTimeout(
      () => setS((p) => next.reduce((acc, f) => f(acc), p)),
      1800
    )
    return () => clearTimeout(timer)
  }, [demo.auto, s.runs, setS])

  // A visitor's own run finishes a moment later.
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const send = () => {
    const prompt = s.draft.trim()
    if (!prompt) return
    const id = `custom-${s.runs.length}`
    const needsApproval = s.mode === 'Write' && s.approval
    act((p) => ({
      ...p,
      draft: '',
      runs: [{ id, prompt, mode: p.mode, status: 'Running' }, ...p.runs],
    }))
    timers.current.push(
      setTimeout(
        () =>
          setS(
            setRun(id, {
              status: needsApproval ? 'PendingApproval' : 'Successful',
              cost: needsApproval ? undefined : '$0.14',
              tokens: '46k',
            })
          ),
        2200
      )
    )
  }

  const wide = width >= 800 // example cards (the console hides them below 800)
  const roomy = width >= 640 // usage and PR columns

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive Plural AI demo"
      section="ai"
      crumbs={[
        'plural ai',
        s.tab === 'agent-runs' ? 'agent runs' : 'sentinels',
      ]}
      height={600}
      className={className}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <Tabs
          tab={s.tab}
          showFilter={roomy && s.tab === 'agent-runs'}
          onTab={(tab) => act((p) => ({ ...p, tab }))}
        />
        {s.tab === 'agent-runs' ? (
          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-4 sm:p-5">
            <section className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[13px] font-semibold">Agent Runs</span>
                <span className={cn('text-[12.5px] leading-snug', ui.light)}>
                  Create a background agent for managing infrastructure changes.
                  It works directly on your active Infrastructure as Code in
                  Plural, making clear and incremental updates.
                </span>
              </div>
              <RunInput
                s={s}
                onDraft={(draft) => act((p) => ({ ...p, draft }))}
                onMode={() =>
                  act((p) => ({
                    ...p,
                    mode: modes[(modes.indexOf(p.mode) + 1) % modes.length],
                  }))
                }
                onBabysit={() => act((p) => ({ ...p, babysit: !p.babysit }))}
                onApproval={() => act((p) => ({ ...p, approval: !p.approval }))}
                onSend={send}
              />
              {wide && (
                <div className="grid grid-cols-3 gap-2">
                  {examples.map((e) => (
                    <button
                      key={e.title}
                      type="button"
                      onClick={() =>
                        act((p) => ({ ...p, draft: e.prompt, mode: 'Write' }))
                      }
                      className={cn(
                        'flex flex-col gap-1.5 border p-3 text-left transition-colors hover:bg-(--s-fill2)',
                        radius.inner,
                        ui.line,
                        ui.fill
                      )}
                    >
                      <span className="text-[12px] font-semibold">
                        {e.title}
                      </span>
                      <span
                        className={cn(
                          'line-clamp-2 text-[11.5px] leading-snug',
                          ui.light
                        )}
                      >
                        {e.prompt}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>
            <section className="flex flex-col gap-2.5">
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold">
                  Agent Run Sessions
                </span>
                <span className={cn('text-[12.5px]', ui.light)}>
                  Current and previous agent runs
                </span>
              </div>
              <RunList
                runs={[...s.runs, ...history]}
                roomy={roomy}
              />
            </section>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col p-4 sm:p-5">
            <Sentinels />
          </div>
        )}
      </div>
    </ConsoleWindow>
  )
}

/* ── Tabs ────────────────────────────────────────────────────────────── */

const tabs: { id: Tab; label: string }[] = [
  { id: 'agent-runs', label: 'Agent runs' },
  { id: 'sentinels', label: 'Sentinels' },
]

function Tabs({
  tab,
  showFilter,
  onTab,
}: {
  tab: Tab
  showFilter: boolean
  onTab: (tab: Tab) => void
}) {
  return (
    <div
      className={cn(
        'flex h-11 shrink-0 items-center gap-1 border-b px-3',
        ui.line
      )}
    >
      <div
        role="tablist"
        aria-label="Plural AI"
        className="flex items-center gap-1"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => onTab(t.id)}
            className={cn(
              'px-2.5 py-1 text-[12.5px] whitespace-nowrap transition-colors hover:text-(--s-text)',
              radius.inner,
              tab === t.id
                ? cn(ui.fillTwo, 'font-semibold text-(--s-text)')
                : ui.xlight
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <span className="ml-auto flex items-center gap-2">
        {showFilter && (
          <span
            aria-hidden="true"
            className={cn(
              'flex w-[180px] items-center justify-between border px-2.5 py-1 text-[12px]',
              radius.inner,
              ui.line,
              ui.xlight
            )}
          >
            Filter by runtime
            <DropdownArrowIcon size={10} />
          </span>
        )}
        <span
          aria-hidden="true"
          className={cn(
            'flex size-7 items-center justify-center border',
            radius.inner,
            ui.line,
            ui.xlight
          )}
        >
          <GearTrainIcon size={13} />
        </span>
      </span>
    </div>
  )
}

/* ── Prompt input ────────────────────────────────────────────────────── */

const selectClass = cn(
  'flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11.5px]',
  radius.inner,
  ui.line,
  ui.light
)

function RunInput({
  s,
  onDraft,
  onMode,
  onBabysit,
  onApproval,
  onSend,
}: {
  s: DemoState
  onDraft: (draft: string) => void
  onMode: () => void
  onBabysit: () => void
  onApproval: () => void
  onSend: () => void
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend()
      }}
      data-demo="prompt"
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
        placeholder="Ask the agent to explore or make updates to your infrastructure."
        aria-label="Agent run prompt"
        className="min-w-0 resize-none bg-transparent text-[13px] leading-snug outline-none placeholder:text-(--s-faint)"
      />
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        <span
          aria-label="Runtime: Claude"
          className={selectClass}
        >
          <ClaudeMark size={11} />
          claude
          <DropdownArrowIcon size={10} />
        </span>
        <button
          type="button"
          data-demo="mode"
          onClick={onMode}
          aria-label={`Mode: ${s.mode}. Change mode`}
          className={cn(selectClass, 'hover:bg-(--s-fill2)')}
        >
          <LogsIcon />
          {s.mode}
          <DropdownArrowIcon size={10} />
        </button>
        <span
          aria-label={`Repository: ${REPO}`}
          className={cn(
            'flex shrink-0 items-center gap-1 px-1.5 text-[11.5px]',
            ui.light
          )}
        >
          {REPO}
          <DropdownArrowIcon size={10} />
        </span>
        {s.mode === 'Write' && (
          <span className="flex items-center gap-3 px-1">
            <Checkbox
              checked={s.babysit}
              onChange={onBabysit}
            >
              Babysit
            </Checkbox>
            <Checkbox
              demo="approval"
              checked={s.approval}
              onChange={onApproval}
            >
              Approval required
            </Checkbox>
          </span>
        )}
        <button
          type="submit"
          data-demo="send"
          aria-label="Start agent run"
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

function Checkbox({
  checked,
  onChange,
  demo,
  children,
}: React.PropsWithChildren<{
  checked: boolean
  onChange: () => void
  demo?: string
}>) {
  return (
    <label
      data-demo={demo}
      className="flex cursor-pointer items-center gap-1.5 text-[12px] whitespace-nowrap select-none"
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'flex size-3.5 items-center justify-center border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-(--s-action-line)',
          'rounded-[3px]',
          checked ? 'border-[#747AF6] bg-[#747AF6] text-white' : ui.line
        )}
      >
        {checked && <Check className="size-2.5 text-white" />}
      </span>
      {children}
    </label>
  )
}

/** Design system LogsIcon, the mode select's icon. */
function LogsIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={11}
      height={11}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M2 3.5h12M2 6.5h8M2 9.5h12M2 12.5h8" />
    </svg>
  )
}

/* ── Run list ────────────────────────────────────────────────────────── */

const statusLabel: Record<Status, string> = {
  Running: 'Running',
  PendingApproval: 'Pending approval',
  Successful: 'Successful',
  Failed: 'Failed',
}

function RunList({ runs, roomy }: { runs: Run[]; roomy: boolean }) {
  return (
    <ul
      className={cn(
        'm-0 flex list-none flex-col overflow-hidden border p-0',
        radius.inner,
        ui.line
      )}
    >
      <AnimatePresence initial={false}>
        {runs.map((run, i) => (
          <motion.li
            key={run.id}
            layout="position"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            data-demo={`run-${run.id}`}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5',
              i > 0 && 'border-t',
              ui.line
            )}
          >
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center border',
                radius.inner,
                ui.line
              )}
            >
              <ClaudeMark size={11} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[12.5px]">
              {run.prompt}
            </span>
            {roomy && (
              <span className="flex w-[92px] shrink-0 justify-end">
                {run.cost ? (
                  <Chip className="font-normal">
                    {run.cost}
                    <span className={ui.xlight}>{run.tokens}</span>
                  </Chip>
                ) : (
                  <span className={cn('text-[12px]', ui.xlight)}>-</span>
                )}
              </span>
            )}
            {roomy && (
              <span className="flex w-[52px] shrink-0 justify-end">
                {run.pr && (
                  <Chip
                    tone={run.pr.merged ? 'neutral' : 'success'}
                    className="font-normal"
                  >
                    <PrOpenIcon size={10} />
                    {run.pr.number}
                  </Chip>
                )}
              </span>
            )}
            <Chip
              tone="info"
              className="w-[60px] justify-center"
            >
              {run.mode}
            </Chip>
            <span className="flex w-4 shrink-0 justify-center">
              <StatusIcon status={run.status} />
            </span>
            <span
              aria-hidden="true"
              className={cn('shrink-0 text-[13px] leading-none', ui.xlight)}
            >
              ›
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

/** RunStatusIcon: the console shows status as an icon, not a chip. */
function StatusIcon({ status }: { status: Status }) {
  const label = statusLabel[status]
  if (status === 'Running')
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        className="flex"
      >
        <Spinner />
      </span>
    )
  return (
    <svg
      viewBox="0 0 16 16"
      width={15}
      height={15}
      role="img"
      aria-label={label}
      className={cn(
        'shrink-0',
        status === 'Successful' && 'text-(--s-success)',
        status === 'Failed' && 'text-(--s-danger)',
        status === 'PendingApproval' && 'text-(--s-warning)'
      )}
    >
      <title>{label}</title>
      {status === 'Successful' && (
        <>
          <circle
            cx="8"
            cy="8"
            r="6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M5.2 8.2l1.9 1.9 3.7-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
      {status === 'Failed' && (
        <>
          <circle
            cx="8"
            cy="8"
            r="7"
            fill="currentColor"
          />
          <path
            d="M5.7 5.7l4.6 4.6M10.3 5.7l-4.6 4.6"
            stroke="var(--s-card)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </>
      )}
      {status === 'PendingApproval' && (
        <>
          <path
            d="M8 1.8l6.6 11.6H1.4Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M8 6.3v3.2M8 11.4v.1"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

/* ── Sentinels tab ───────────────────────────────────────────────────── */

function Sentinels() {
  const head = cn('text-[11.5px] font-semibold', ui.xlight)
  const grid =
    'grid grid-cols-[minmax(0,1.3fr)_minmax(0,1.4fr)_80px_72px] items-center gap-3 px-4'
  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col overflow-y-auto border',
        radius.inner,
        ui.line
      )}
    >
      <div className={cn(grid, 'border-b py-2', ui.line, ui.fill)}>
        <span className={head}>Name</span>
        <span className={head}>Checks</span>
        <span className={head}>Last run</span>
        <span className={head}>Run status</span>
      </div>
      {sentinels.map((row, i) => (
        <div
          key={row.name}
          className={cn(grid, 'py-3', i > 0 && 'border-t', ui.line)}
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
