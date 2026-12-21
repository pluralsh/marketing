'use client'

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'

import {
  AddIcon,
  AiSparkleOutlineIcon,
  ArrowLeftIcon,
  CatalogIcon,
  CliIcon,
  CloseIcon,
  DropdownArrowIcon,
  ExpandIcon,
  FlowIcon,
  GitCompareIcon,
  InfoIcon,
  MonitorIcon,
  PrOpenIcon,
  ReloadIcon,
  SelectElementIcon,
  StackIcon,
  WarningShieldIcon,
  WorkbenchIcon,
} from '../consoleIcons'
import {
  actionButton,
  Card,
  Check,
  Chip,
  Contours,
  Cursor,
  radius,
  type ShotTheme,
  shotThemes,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { ClaudeMark, OpenAIMark } from './DevboxesShots'

/*
 * The Devboxes hero: the Devbox workspace as it looks in the console
 * (pluralsh/console, workbenches/workbench/devboxes), simplified. Icon rail,
 * breadcrumb, the Devbox's sessions, the agent chat with its composer and a
 * permission card, and the terminal panel. Visitors can switch sessions,
 * message the agent, answer the permission request, change autonomy, and use
 * the terminal, changes and browser tabs. Until they touch it, it plays a
 * short script while on screen. See docs/product-shots.md.
 *
 * Data is illustrative: the fancy-river fuzz session follows the page's
 * other shots, "Fix Flow 500s" is the Workbenches demo (PR #232); the other
 * sessions and PR numbers are made up.
 */

type Harness = 'claude' | 'codex'

type Session = {
  id: string
  title: string
  harness: Harness
  age: string
  running?: boolean
  pr?: string
}

const sessions: Session[] = [
  {
    id: 'fuzz',
    title: 'Fuzz the ledger parser for 4 hours',
    harness: 'claude',
    age: '3h ago',
    running: true,
    pr: '#921',
  },
  {
    id: 'ingress',
    title: 'Upgrade ingress-nginx to 1.12 on staging',
    harness: 'codex',
    age: '1h ago',
    running: true,
  },
  {
    id: 'flow',
    title: 'Fix Flow 500s on demo-prod',
    harness: 'claude',
    age: '5h ago',
    pr: '#232',
  },
  {
    id: 'stripe',
    title: 'Bump stripe-go to v79',
    harness: 'codex',
    age: '6h ago',
    pr: '#918',
  },
  {
    id: 'compose',
    title: 'Add a Compose stack for payments e2e',
    harness: 'claude',
    age: '1d ago',
    pr: '2 PRs',
  },
  {
    id: 'nodes',
    title: 'Right-size prod node groups',
    harness: 'claude',
    age: '2d ago',
  },
]

const harnessNames: Record<Harness, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
}

function HarnessMark({
  harness,
  size = 12,
}: {
  harness: Harness
  size?: number
}) {
  return harness === 'claude' ? (
    <ClaudeMark size={size} />
  ) : (
    <OpenAIMark size={size} />
  )
}

/** Inline code, as the console's chat markdown renders it. */
function Code({ children }: React.PropsWithChildren) {
  return (
    <code
      className={cn(
        'font-console-mono px-1 py-px text-[11.5px]',
        radius.chip,
        ui.fillTwo
      )}
    >
      {children}
    </code>
  )
}

/* ── Transcripts ─────────────────────────────────────────────────────── */

type Turn =
  | { from: 'you'; text: string }
  | { from: 'agent'; body: React.ReactNode }
  | { from: 'permission' }

const fuzzReport = (
  <>
    <p className="m-0">
      Found and fixed a crasher in <Code>parseAmount</Code>. The fix is on PR
      #921; CI hasn’t run on it yet.
    </p>
    <p className="m-0">
      <strong className="text-(--s-text)">What failed:</strong>{' '}
      <Code>FuzzParseAmount</Code> panicked on the input{' '}
      <Code>&quot;-0.00&quot;</Code> after 409M execs.
    </p>
    <p className="m-0">
      <strong className="text-(--s-text)">Cause:</strong>{' '}
      <Code>strconv.ParseFloat</Code> returns negative zero, and{' '}
      <Code>Amount.Cents()</Code> divides by its sign (
      <Code>amount.go:41-48</Code>).
    </p>
    <div className="flex flex-col gap-1">
      <strong className="text-(--s-text)">How I confirmed it:</strong>
      <ul className="m-0 flex list-disc flex-col gap-1 pl-5">
        <li>The crasher fails on main and passes on this branch.</li>
        <li>418M more execs since the fix, with no new crashers.</li>
      </ul>
    </div>
  </>
)

const transcripts: Record<string, Turn[]> = {
  fuzz: [
    {
      from: 'you',
      text: 'Fuzz the ledger parser for 4 hours. Fix anything you find and open a PR.',
    },
    { from: 'agent', body: fuzzReport },
  ],
  ingress: [
    {
      from: 'you',
      text: 'Upgrade ingress-nginx to 1.12 on staging and check every ingress still routes.',
    },
    {
      from: 'agent',
      body: (
        <p className="m-0">
          Two ingresses use a <Code>configuration-snippet</Code> annotation,
          which 1.12 disables by default. I’m moving them to a ConfigMap before
          I run <Code>helm diff</Code>.
        </p>
      ),
    },
  ],
  flow: [
    { from: 'you', text: 'Fix the Flow 500s on demo-prod.' },
    {
      from: 'agent',
      body: (
        <p className="m-0">
          The <Code>/ping</Code> handler raised on 1 in 3 calls. I removed the
          exception and opened PR #232 in pluralsh/plrl-cd-test.
        </p>
      ),
    },
  ],
  stripe: [
    {
      from: 'you',
      text: 'Bump stripe-go to v79 and fix anything that breaks.',
    },
    {
      from: 'agent',
      body: (
        <p className="m-0">
          v79 changed how payment intents confirm, so I updated 6 call sites.
          The billing tests pass and PR #918 is open.
        </p>
      ),
    },
  ],
  compose: [
    {
      from: 'you',
      text: 'Add a Compose stack so the payments e2e tests run locally.',
    },
    {
      from: 'agent',
      body: (
        <p className="m-0">
          Added <Code>docker-compose.e2e.yml</Code> with postgres, redis and
          payments-api, plus a CI job that runs it. Both PRs are merged.
        </p>
      ),
    },
  ],
  nodes: [
    {
      from: 'you',
      text: 'Right-size the prod node groups from last month’s usage.',
    },
    {
      from: 'agent',
      body: (
        <p className="m-0">
          CPU requests average 31% of allocatable. I’d move{' '}
          <Code>general-m5</Code> to <Code>m6i.xlarge</Code> and cut the max
          from 40 to 28 nodes. Want a PR?
        </p>
      ),
    },
  ],
}

const steerAsk = 'Also fuzz parseCurrency while you’re at it'

const devUrl = 'localhost:8080/amounts?value=-0.00'

/* ── State ────────────────────────────────────────────────────────────── */

type Tab = 'terminal' | 'changes' | 'browser'
type Answer = 'once' | 'always' | 'reject' | null

type DemoState = {
  session: string
  draft: string
  steered: boolean
  typing: boolean
  answer: Answer
  extra: Record<string, Turn[]>
  autonomy: 0 | 1 | 2
  tab: Tab
  main: 'chat' | Tab
  shell: string[]
  showDone: boolean
  /** The steering reply is on its way (see the effect in DevboxDesktop). */
  steering: boolean
  /** Browser address bar and the page it's showing. */
  url: string
  page: string
}

const initial: DemoState = {
  session: 'fuzz',
  draft: '',
  steered: false,
  typing: false,
  answer: null,
  extra: {},
  autonomy: 1,
  tab: 'terminal',
  main: 'chat',
  shell: [],
  showDone: true,
  steering: false,
  url: devUrl,
  page: devUrl,
}

const autonomyLevels = [
  { label: 'Manual', body: 'Ask before every action that needs permission' },
  { label: 'Auto', body: 'A reviewer approves safe actions and asks you' },
  { label: 'Full', body: 'Approve everything without asking' },
]

type Step = {
  ms: number
  /** data-demo ids to point at; the first one on screen wins. */
  target?: string | string[]
  press?: boolean
  apply?: (s: DemoState) => DemoState
}

const script: Step[] = [
  { ms: 2400, target: 'composer' },
  { ms: 1300, target: 'composer', apply: (s) => ({ ...s, draft: steerAsk }) },
  { ms: 600, target: 'send' },
  {
    ms: 1500,
    target: 'send',
    press: true,
    apply: (s) => ({ ...s, draft: '', typing: true, steering: true }),
  },
  {
    ms: 1600,
    target: 'allow-once',
    apply: (s) => ({ ...s, typing: false, steered: true, steering: false }),
  },
  { ms: 700, target: 'allow-once', press: true },
  {
    ms: 2600,
    target: 'allow-once',
    apply: (s) => ({ ...s, answer: 'once' }),
  },
  // Narrow windows have no side panel: the chat's Changes button opens it.
  { ms: 900, target: ['tab-changes', 'open-changes'] },
  {
    ms: 3200,
    target: ['tab-changes', 'open-changes'],
    press: true,
    apply: (s) => ({ ...s, tab: 'changes', main: 'changes' }),
  },
  { ms: 900, target: 'tab-browser' },
  {
    ms: 4600,
    target: 'tab-browser',
    press: true,
    apply: (s) => ({ ...s, tab: 'browser', main: 'browser' }),
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function DevboxDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const winRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { amount: 0.35 })
  const reduced = useReducedMotion()

  const [s, setS] = useState<DemoState>(initial)
  const [pinned, setPinned] = useState(false)
  const [step, setStep] = useState(0)
  const [width, setWidth] = useState(1200)
  const [cursor, setCursor] = useState<{ left: string; top: string } | null>(
    null
  )

  const auto = !pinned && !reduced

  // Layout follows the window's own width, not the viewport's.
  useLayoutEffect(() => {
    const el = winRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const full = width >= 960 // rail, sessions, chat and the side panel
  const mid = width >= 720 // rail, sessions and chat

  // Autoplay: step through the script while on screen, then start over.
  useEffect(() => {
    if (!auto || !inView) return
    const timer = setTimeout(() => {
      const next = step + 1
      if (next >= script.length) {
        setS(initial)
        setStep(0)
        return
      }
      const apply = script[next].apply
      if (apply) setS(apply)
      setStep(next)
    }, script[step].ms)
    return () => clearTimeout(timer)
  }, [auto, inView, step])

  // Point the cursor at the current step's target.
  useLayoutEffect(() => {
    if (!auto) return
    const win = winRef.current
    const target = script[step].target
    const el = [target ?? []]
      .flat()
      .map((id) => win?.querySelector(`[data-demo="${id}"]`))
      .find(Boolean)
    if (!win || !el) {
      setCursor(null)
      return
    }
    const w = win.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setCursor({
      left: `${r.left - w.left + Math.min(r.width * 0.5, 48)}px`,
      top: `${r.top - w.top + r.height * 0.55}px`,
    })
  }, [auto, step, s, width])

  // Once a visitor has taken over, a steering reply in flight still lands,
  // whether autoplay or the visitor sent the ask.
  useEffect(() => {
    if (auto || !s.steering) return
    const timer = setTimeout(
      () =>
        setS((p) => ({ ...p, typing: false, steered: true, steering: false })),
      1000
    )
    return () => clearTimeout(timer)
  }, [auto, s.steering])

  /** Any real input takes over from autoplay. */
  const act = (change: (s: DemoState) => DemoState) => {
    setPinned(true)
    setS(change)
  }

  const send = (text: string) => {
    const t = text.trim()
    if (!t) return
    const id = s.session
    if (id === 'fuzz' && !s.steered && t === steerAsk) {
      act((p) => ({ ...p, draft: '', typing: true, steering: true }))
      return
    }
    act((p) => ({
      ...p,
      draft: '',
      typing: true,
      extra: {
        ...p.extra,
        [id]: [...(p.extra[id] ?? []), { from: 'you', text: t }],
      },
    }))
    setTimeout(
      () =>
        setS((p) => ({
          ...p,
          typing: false,
          extra: {
            ...p.extra,
            [id]: [
              ...(p.extra[id] ?? []),
              {
                from: 'agent',
                body: (
                  <p className="m-0">
                    Got it. I’ve added that to the plan and I’ll keep going.
                  </p>
                ),
              },
            ],
          },
        })),
      1000
    )
  }

  const panel = (
    <SidePanel
      s={s}
      onTab={(tab) => act((p) => ({ ...p, tab, main: full ? p.main : tab }))}
      onCommand={(cmd) => act((p) => ({ ...p, shell: [...p.shell, cmd] }))}
      onBrowser={(b) => act((p) => ({ ...p, ...b }))}
      onClose={full ? undefined : () => act((p) => ({ ...p, main: 'chat' }))}
    />
  )

  return (
    <div
      ref={stageRef}
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className={cn(
        'font-console relative overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) p-[clamp(10px,3vw,40px)] text-(--s-text)',
        className
      )}
    >
      <Contours />
      <div
        ref={winRef}
        role="group"
        aria-label="Interactive Devboxes demo"
        // Any real input inside the demo takes over from autoplay, including
        // typing into the terminal or browser before anything is submitted.
        onPointerDownCapture={() => setPinned(true)}
        onKeyDownCapture={() => setPinned(true)}
        className={cn(
          'relative flex h-[620px] overflow-hidden border text-[13px] shadow-(--s-glow)',
          radius.card,
          ui.card
        )}
      >
        {mid && <Rail />}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar compact={!mid} />
          <div className="flex min-h-0 flex-1">
            {mid && (
              <SessionList
                s={s}
                onOpen={(session) =>
                  act((p) => ({ ...p, session, main: 'chat', draft: '' }))
                }
                onToggleDone={() =>
                  act((p) => ({ ...p, showDone: !p.showDone }))
                }
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              {!full && s.main !== 'chat' ? (
                panel
              ) : (
                <Chat
                  s={s}
                  full={full}
                  onDraft={(draft) => act((p) => ({ ...p, draft }))}
                  onSend={send}
                  onAnswer={(answer) => act((p) => ({ ...p, answer }))}
                  onAutonomy={() =>
                    act((p) => ({
                      ...p,
                      autonomy: ((p.autonomy + 1) % 3) as 0 | 1 | 2,
                    }))
                  }
                  onPanel={(tab) => act((p) => ({ ...p, tab, main: tab }))}
                />
              )}
            </div>
          </div>
        </div>
        {full && (
          <div className={cn('flex w-[34%] shrink-0 border-l', ui.line)}>
            {panel}
          </div>
        )}
        {auto && cursor && (
          <Cursor
            at={cursor}
            pressed={script[step].press}
          />
        )}
      </div>
    </div>
  )
}

/* ── Chrome: rail and breadcrumb ─────────────────────────────────────── */

const railIcons = [
  WorkbenchIcon,
  FlowIcon,
  StackIcon,
  CatalogIcon,
  AiSparkleOutlineIcon,
  WarningShieldIcon,
]

function Rail() {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex w-12 shrink-0 flex-col items-center gap-1 border-r py-3',
        ui.line,
        ui.fill
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brand/plural-app-logo.svg"
        alt=""
        width={18}
        height={18}
        className="mb-3"
      />
      {railIcons.map((Icon, i) => (
        <span
          key={i}
          className={cn(
            'flex size-8 items-center justify-center',
            radius.inner,
            i === 0 ? cn(ui.fillTwo, 'text-(--s-text)') : ui.xlight
          )}
        >
          <Icon size={15} />
        </span>
      ))}
      <span
        className={cn(
          'mt-auto flex size-7 items-center justify-center border text-[10px] font-semibold',
          radius.inner,
          ui.line,
          ui.light
        )}
      >
        MK
      </span>
    </div>
  )
}

function TopBar({ compact }: { compact: boolean }) {
  const crumbs = compact
    ? ['devboxes', 'fancy-river']
    : [
        'all projects',
        'workbenches',
        'demo-workbench',
        'devboxes',
        'fancy-river',
      ]
  return (
    <div
      className={cn(
        'flex h-10 shrink-0 items-center gap-2 border-b px-4 text-[12px]',
        ui.line
      )}
    >
      {crumbs.map((c, i) => (
        <span
          key={c}
          className="flex min-w-0 items-center gap-2"
        >
          {i > 0 && <span className={ui.xlight}>/</span>}
          <span
            className={cn(
              'truncate',
              i === crumbs.length - 1 ? 'text-(--s-text)' : ui.xlight
            )}
          >
            {c}
          </span>
        </span>
      ))}
    </div>
  )
}

/* ── Sessions ────────────────────────────────────────────────────────── */

function SessionList({
  s,
  onOpen,
  onToggleDone,
}: {
  s: DemoState
  onOpen: (id: string) => void
  onToggleDone: () => void
}) {
  const running = sessions.filter((x) => x.running)
  const done = sessions.filter((x) => !x.running)
  return (
    <div
      className={cn(
        'flex w-[232px] shrink-0 flex-col gap-1.5 overflow-y-auto border-r p-3',
        ui.line
      )}
    >
      <span
        className={cn(
          'mb-1.5 flex items-center gap-2.5 border px-3 py-2',
          radius.inner,
          ui.line,
          ui.fill
        )}
      >
        <span className="size-2 rounded-full bg-(--s-success-line) shadow-[0_0_0_3px_var(--s-success-bg)]" />
        <span className="font-console-mono flex-1 text-[12px]">
          fancy-river
        </span>
        <DropdownArrowIcon
          size={12}
          className={ui.xlight}
        />
      </span>
      <span
        className={cn(
          'mb-1 flex items-center justify-between px-1 text-[12px]',
          ui.xlight
        )}
      >
        Sessions
        <span className="flex items-center gap-1 font-semibold text-(--s-text)">
          <AddIcon size={11} /> New session
        </span>
      </span>
      <Group
        label="Running"
        count={running.length}
        icon={<Spinner />}
        open
      />
      {running.map((x) => (
        <SessionRow
          key={x.id}
          session={x}
          active={s.session === x.id}
          onOpen={onOpen}
        />
      ))}
      <Group
        label="Completed"
        count={done.length}
        icon={<Check />}
        open={s.showDone}
        onToggle={onToggleDone}
      />
      <AnimatePresence initial={false}>
        {s.showDone &&
          done.map((x) => (
            <motion.div
              key={x.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
            >
              <SessionRow
                session={x}
                active={s.session === x.id}
                onOpen={onOpen}
              />
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  )
}

function Group({
  label,
  count,
  icon,
  open,
  onToggle,
}: {
  label: string
  count: number
  icon: React.ReactNode
  open: boolean
  onToggle?: () => void
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      disabled={!onToggle}
      onClick={onToggle}
      className={cn(
        'mt-1 flex items-center gap-2 px-2.5 py-1.5 text-left font-semibold',
        radius.inner,
        ui.fill
      )}
    >
      <DropdownArrowIcon
        size={10}
        className={cn('transition-transform', ui.xlight, !open && '-rotate-90')}
      />
      <span className="flex">{icon}</span>
      {label}
      <span className={cn('font-normal', ui.xlight)}>{count}</span>
    </button>
  )
}

function SessionRow({
  session,
  active,
  onOpen,
}: {
  session: Session
  active: boolean
  onOpen: (id: string) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onOpen(session.id)}
      className={cn(
        'flex w-full items-center gap-2 px-2.5 py-2 text-left transition-colors hover:bg-(--s-fill)',
        radius.inner,
        active && ui.fillTwo
      )}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[12.5px]">{session.title}</span>
        <span
          className={cn('flex items-center gap-1.5 text-[11px]', ui.xlight)}
        >
          <HarnessMark
            harness={session.harness}
            size={10}
          />
          <span className="truncate">
            {harnessNames[session.harness]} · {session.age}
          </span>
        </span>
      </span>
      {session.pr && (
        <span
          className={cn(
            'flex shrink-0 items-center gap-1 border px-1.5 py-px text-[11px]',
            radius.chip,
            ui.line,
            ui.light
          )}
        >
          <PrOpenIcon size={10} />
          {session.pr}
        </span>
      )}
    </button>
  )
}

/* ── Chat ────────────────────────────────────────────────────────────── */

function Chat({
  s,
  full,
  onDraft,
  onSend,
  onAnswer,
  onAutonomy,
  onPanel,
}: {
  s: DemoState
  full: boolean
  onDraft: (draft: string) => void
  onSend: (text: string) => void
  onAnswer: (answer: Answer) => void
  onAutonomy: () => void
  onPanel: (tab: Tab) => void
}) {
  const session = sessions.find((x) => x.id === s.session) ?? sessions[0]
  const isFuzz = session.id === 'fuzz'
  const turns: Turn[] = [
    ...transcripts[session.id],
    ...(isFuzz && s.steered
      ? ([
          { from: 'you', text: steerAsk },
          {
            from: 'agent',
            body: (
              <p className="m-0">
                On it. I added <Code>FuzzParseCurrency</Code> next to the
                existing target and started both. I need to push the new seed
                corpus to the PR branch.
              </p>
            ),
          },
          { from: 'permission' },
        ] as Turn[])
      : []),
    ...(isFuzz && s.answer && s.answer !== 'reject'
      ? ([
          {
            from: 'agent',
            body: (
              <p className="m-0">
                Pushed to <Code>fuzz/parse-amount</Code> and updated PR #921.
                Both targets are running, and I’ll report back at the 4 hour
                mark.
              </p>
            ),
          },
        ] as Turn[])
      : []),
    ...(s.extra[session.id] ?? []),
  ]

  const reduced = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = listRef.current
    if (el)
      el.scrollTo({
        top: el.scrollHeight,
        behavior: reduced ? 'instant' : 'smooth',
      })
  }, [turns.length, s.typing, s.session, reduced])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          'flex h-11 shrink-0 items-center gap-2.5 border-b px-4',
          ui.line
        )}
      >
        <span className="min-w-0 truncate font-semibold">{session.title}</span>
        <InfoIcon
          size={12}
          className={cn('hidden shrink-0 sm:block', ui.xlight)}
        />
        <span
          className={cn('hidden shrink-0 text-[12px] sm:inline', ui.xlight)}
        >
          Up 3h 12m
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {!full && (
            <button
              type="button"
              onClick={() => onPanel('terminal')}
              aria-label="Terminal"
              className={cn(
                'flex items-center gap-1.5 border px-2 py-1 text-[12px]',
                radius.inner,
                ui.line
              )}
            >
              <CliIcon size={12} />
            </button>
          )}
          <button
            type="button"
            data-demo={full ? undefined : 'open-changes'}
            onClick={() => onPanel('changes')}
            className={cn(
              'flex items-center gap-1.5 border px-2 py-1 text-[12px]',
              radius.inner,
              ui.line
            )}
          >
            <GitCompareIcon size={12} />
            <span className="hidden sm:inline">3 files</span>
            <span className="text-(--s-success)">+48</span>
            <span className="text-(--s-danger)">−6</span>
          </button>
        </span>
      </div>

      <div
        ref={listRef}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 text-[13px] leading-[1.6]"
      >
        {turns.map((t, i) =>
          t.from === 'you' ? (
            <motion.p
              key={`${session.id}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'm-0 ml-10 self-end px-3.5 py-2.5 leading-snug',
                radius.card,
                ui.fillTwo
              )}
            >
              {t.text}
            </motion.p>
          ) : t.from === 'agent' ? (
            <motion.div
              key={`${session.id}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex flex-col gap-2.5', ui.light)}
            >
              {t.body}
            </motion.div>
          ) : (
            <Permission
              key={`${session.id}-${i}`}
              answer={s.answer}
              onAnswer={onAnswer}
            />
          )
        )}
        {s.typing && (
          <span
            className={cn('flex items-center gap-2 text-[12px]', ui.xlight)}
          >
            <Spinner /> Working
          </span>
        )}
      </div>

      <Composer
        s={s}
        harness={session.harness}
        onDraft={onDraft}
        onSend={onSend}
        onAutonomy={onAutonomy}
      />
    </div>
  )
}

function Permission({
  answer,
  onAnswer,
}: {
  answer: Answer
  onAnswer: (answer: Answer) => void
}) {
  const options = [
    { id: 'once' as const, label: 'Allow once' },
    { id: 'always' as const, label: 'Always allow' },
    { id: 'reject' as const, label: 'Reject' },
  ]
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex flex-col gap-2.5 border px-3.5 py-3',
        radius.card,
        answer ? ui.line : 'border-(--s-warning-line)',
        ui.fill
      )}
    >
      <span className="flex items-center gap-2 font-semibold">
        {answer ? (
          <Check />
        ) : (
          <span className="size-2 rounded-full bg-(--s-warning-line)" />
        )}
        Permission requested
      </span>
      <code
        className={cn(
          'font-console-mono block truncate border bg-(--s-well) px-2.5 py-1.5 text-[11.5px]',
          radius.inner,
          ui.line
        )}
      >
        git push origin fuzz/parse-amount
      </code>
      <span className={cn('text-[12px]', ui.xlight)}>
        {answer === 'reject'
          ? 'Rejected. The agent keeps the corpus local.'
          : answer
            ? `Allowed ${answer === 'always' ? 'for this session' : 'once'} by you`
            : 'Asked you because it pushes to a remote'}
      </span>
      {!answer && (
        <span className="flex flex-wrap gap-2">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              data-demo={o.id === 'once' ? 'allow-once' : undefined}
              onClick={() => onAnswer(o.id)}
              className={cn(
                'px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap transition-colors',
                radius.inner,
                o.id === 'once'
                  ? actionButton
                  : cn('border hover:bg-(--s-fill2)', ui.line)
              )}
            >
              {o.label}
            </button>
          ))}
        </span>
      )}
    </motion.div>
  )
}

function Composer({
  s,
  harness,
  onDraft,
  onSend,
  onAutonomy,
}: {
  s: DemoState
  harness: Harness
  onDraft: (draft: string) => void
  onSend: (text: string) => void
  onAutonomy: () => void
}) {
  const level = autonomyLevels[s.autonomy]
  const pill = cn(
    'flex shrink-0 items-center gap-1.5 border px-2 py-1 text-[11.5px] whitespace-nowrap',
    radius.inner,
    ui.line,
    ui.light
  )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSend(s.draft)
      }}
      className="shrink-0 px-4 pb-4"
    >
      <div
        data-demo="composer"
        className={cn(
          '@container flex flex-col gap-3 border p-3 focus-within:border-(--s-action-line)',
          radius.card,
          ui.line,
          ui.fill
        )}
      >
        <input
          value={s.draft}
          onChange={(e) => onDraft(e.target.value)}
          placeholder="Message the agent, / for commands or @ for files"
          aria-label="Message the agent"
          className="min-w-0 bg-transparent text-[13px] outline-none placeholder:text-(--s-faint)"
        />
        <div className="flex items-center gap-1.5 overflow-hidden">
          <span className={cn(pill, 'hidden @[400px]:flex')}>
            <AddIcon size={11} />
          </span>
          <span className={pill}>
            <HarnessMark harness={harness} />
            {harnessNames[harness]}
          </span>
          <span className={cn(pill, 'hidden @[520px]:flex')}>
            Default (recommended) <DropdownArrowIcon size={10} />
          </span>
          <button
            type="button"
            onClick={onAutonomy}
            title={level.body}
            className={cn(pill, 'hover:bg-(--s-fill2)')}
          >
            <span
              aria-hidden="true"
              className="flex gap-px"
            >
              {[0, 1, 2].map((b) => (
                <span
                  key={b}
                  className={cn(
                    'h-2.5 w-[3px]',
                    b <= s.autonomy
                      ? 'bg-(--s-warning-line)'
                      : 'bg-(--s-line-strong)'
                  )}
                />
              ))}
            </span>
            {level.label}
          </button>
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {s.typing && <Spinner />}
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

/* ── Side panel: terminal, changes, browser ──────────────────────────── */

const shellPrompt = 'ledger git:(fuzz/parse-amount)'

const shellReplies: Record<string, string[]> = {
  ls: ['amount.go  amount_test.go  currency.go  go.mod  testdata'],
  'git status': [
    'On branch fuzz/parse-amount',
    'nothing to commit, working tree clean',
  ],
  'go test ./...': [
    'ok   acme/ledger        1.82s',
    'ok   acme/ledger/money  0.44s',
  ],
  'docker ps': [
    'CONTAINER ID   IMAGE         STATUS',
    '3f9a2c1d8e7b   postgres:16   Up 3 hours',
  ],
}

const changedFiles = [
  { file: 'ledger/amount.go', add: 9, del: 4 },
  { file: 'ledger/amount_test.go', add: 18, del: 0 },
  { file: 'ledger/testdata/fuzz/FuzzParseAmount/9f1c2e', add: 21, del: 2 },
]

const diff = [
  ' func parseAmount(s string) (Amount, error) {',
  '-\tv, err := strconv.ParseFloat(s, 64)',
  '+\tv, err := decimal.Parse(s)',
  ' \tif err != nil {',
  ' \t\treturn Amount{}, err',
  ' \t}',
  '+\tif v.IsZero() {',
  '+\t\tv = decimal.Zero // normalize -0.00',
  '+\t}',
]

function SidePanel({
  s,
  onTab,
  onCommand,
  onBrowser,
  onClose,
}: {
  s: DemoState
  onTab: (tab: Tab) => void
  onCommand: (cmd: string) => void
  onBrowser: (b: { url?: string; page?: string }) => void
  onClose?: () => void
}) {
  const [cmd, setCmd] = useState('')
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'terminal', label: 'Terminal', icon: <CliIcon size={12} /> },
    { id: 'changes', label: 'Changes', icon: <GitCompareIcon size={12} /> },
    { id: 'browser', label: 'Browser', icon: <MonitorIcon size={12} /> },
  ]
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div
        className={cn(
          'flex h-10 shrink-0 items-center gap-1 border-b px-2.5',
          ui.line,
          ui.fill
        )}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className={cn('mr-1 px-1.5 py-1 text-[12px]', ui.xlight)}
          >
            ← Chat
          </button>
        )}
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            data-demo={`tab-${t.id}`}
            aria-pressed={s.tab === t.id}
            onClick={() => onTab(t.id)}
            aria-label={t.label}
            className={cn(
              'flex h-7 items-center gap-1.5 border px-2 text-[12px] transition-colors',
              radius.inner,
              s.tab === t.id
                ? cn(ui.line, ui.fillTwo, 'text-(--s-text)')
                : cn('border-transparent hover:text-(--s-text)', ui.xlight)
            )}
          >
            {t.icon}
            {s.tab === t.id && <span>{t.label}</span>}
          </button>
        ))}
        {s.tab === 'terminal' && (
          <span className="ml-auto">
            <Chip tone="success">connected</Chip>
          </span>
        )}
      </div>

      {s.tab === 'terminal' && (
        <div className="flex min-h-0 flex-1 flex-col bg-(--s-well)">
          <div
            className={cn(
              'flex h-11 shrink-0 items-center gap-2 border-b px-3 text-[11.5px]',
              ui.line
            )}
          >
            <span
              className={cn(
                'flex items-center gap-1.5 px-1.5 py-0.5',
                radius.chip,
                ui.fillTwo
              )}
            >
              <CliIcon size={10} /> zsh dev
            </span>
            <AddIcon
              size={10}
              className={ui.xlight}
            />
          </div>
          <div className="font-console-mono min-h-0 flex-1 overflow-y-auto px-3.5 py-3 text-[11.5px] leading-[1.75]">
            <ShellLine cmd="go test ./..." />
            {shellReplies['go test ./...'].map((l) => (
              <div
                key={l}
                className={ui.xlight}
              >
                {l}
              </div>
            ))}
            {s.shell.map((c, i) => (
              <div key={i}>
                <ShellLine cmd={c} />
                {(
                  shellReplies[c] ?? [
                    `zsh: command not found: ${c.split(' ')[0]}`,
                  ]
                ).map((l) => (
                  <div
                    key={l}
                    className={ui.xlight}
                  >
                    {l}
                  </div>
                ))}
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (cmd.trim()) onCommand(cmd.trim())
                setCmd('')
              }}
              className="flex items-center gap-2"
            >
              <span className="shrink-0 text-(--s-success)">➜</span>
              <span className="shrink-0 truncate text-(--s-info)">
                {shellPrompt}
              </span>
              <input
                value={cmd}
                onChange={(e) => setCmd(e.target.value)}
                aria-label="Terminal command"
                placeholder="try ls"
                className="min-w-0 flex-1 bg-transparent text-(--s-text) caret-(--s-text) outline-none placeholder:text-(--s-faint)"
              />
            </form>
          </div>
        </div>
      )}

      {s.tab === 'changes' && (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <ul className={cn('m-0 list-none border-b p-0 text-[12px]', ui.line)}>
            {changedFiles.map((f, i) => (
              <li
                key={f.file}
                className={cn(
                  'flex items-center gap-2 px-3.5 py-2',
                  i === 0 && ui.fill
                )}
              >
                <span className="font-console-mono min-w-0 flex-1 truncate">
                  {f.file}
                </span>
                <span className="text-(--s-success)">+{f.add}</span>
                <span className="text-(--s-danger)">−{f.del}</span>
              </li>
            ))}
          </ul>
          <div className="font-console-mono flex-1 bg-(--s-well) px-2 py-2.5 text-[11.5px] leading-[1.75]">
            {diff.map((line, i) => (
              <div
                key={i}
                className={cn(
                  'px-1.5 whitespace-pre',
                  line.startsWith('+') &&
                    'bg-(--s-success-bg) text-(--s-success)',
                  line.startsWith('-') &&
                    'bg-(--s-danger-bg) text-(--s-danger)',
                  line.startsWith(' ') && ui.light
                )}
              >
                {line.replace(/\t/g, '  ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {s.tab === 'browser' && (
        <BrowserPane
          url={s.url}
          page={s.page}
          onBrowser={onBrowser}
        />
      )}
    </div>
  )
}

function ShellLine({ cmd }: { cmd: string }) {
  return (
    <div className="flex gap-2">
      <span className="shrink-0 text-(--s-success)">➜</span>
      <span className="shrink-0 truncate text-(--s-info)">{shellPrompt}</span>
      <span className="truncate">{cmd}</span>
    </div>
  )
}

/* ── Benefit shot: steer the agent mid-task ──────────────────────────── */

/** You redirect a running agent without stopping it. */
export function SteerShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <SnippetStage theme={theme}>
      <Card>
        <div
          className={cn('flex items-center gap-2 border-b px-4 py-3', ui.line)}
        >
          <ClaudeMark size={14} />
          <span className="font-semibold">fancy-river</span>
          <span className="ml-auto">
            <Chip tone="info">
              <Spinner /> Running
            </Chip>
          </span>
        </div>
        <div className="flex flex-col gap-3 px-4 py-3.5 text-[12.5px] leading-snug">
          <p className={cn('m-0', ui.light)}>
            Found a crasher in parseAmount. Fixed it and kept fuzzing.
          </p>
          <p
            className={cn(
              'm-0 ml-6 self-end px-3 py-2',
              radius.card,
              ui.fillTwo
            )}
          >
            {steerAsk}
          </p>
          <p className={cn('m-0', ui.light)}>
            On it. I added FuzzParseCurrency and I’m running both targets.
          </p>
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
            ui.line
          )}
        >
          <span className={cn('flex items-center gap-2', ui.xlight)}>
            <Check /> Plan updated mid-task
          </span>
          <span
            className={cn(
              'px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
              radius.inner,
              actionButton
            )}
          >
            Take over terminal
          </span>
        </div>
      </Card>
    </SnippetStage>
  )
}

/* ── Browser: the Devbox's desktop, streamed ─────────────────────────── */

/** The console's "Opening the browser" loader: a 3x3 grid of fading dots. */
function DotsSpinner() {
  return (
    <span
      aria-hidden="true"
      className="grid grid-cols-3 gap-[3px]"
    >
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 150}ms` }}
          className="size-[3px] animate-pulse rounded-full bg-(--s-muted)"
        />
      ))}
    </span>
  )
}

function NavGlyph({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={13}
      height={13}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={d} />
    </svg>
  )
}

/** Address and page live in the demo's state, so switching tabs keeps them. */
function BrowserPane({
  url,
  page,
  onBrowser,
}: {
  url: string
  page: string
  onBrowser: (b: { url?: string; page?: string }) => void
}) {
  const reduced = useReducedMotion()
  const [loading, setLoading] = useState(!reduced)
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 1500)
    return () => clearTimeout(t)
  }, [loading])

  const dev = page.startsWith('localhost:8080')
  const title = dev ? 'localhost:8080/amounts' : page || 'about:blank'

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        aria-hidden="true"
        className={cn(
          'flex h-11 shrink-0 items-center justify-end gap-3.5 border-b px-3.5',
          ui.line,
          ui.xlight
        )}
      >
        <SelectElementIcon size={13} />
        <ArrowLeftIcon size={13} />
        <ExpandIcon size={13} />
      </div>

      {/* The Devbox's desktop, streamed from the VM */}
      <div
        className="relative flex min-h-0 flex-1 flex-col items-center px-[6%] pt-[6%] pb-10"
        style={{
          background:
            'radial-gradient(90% 55% at 95% 105%, rgb(74 128 196 / 0.38), transparent 70%), var(--s-fill2)',
        }}
      >
        <div
          className={cn(
            'flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[8px] border bg-(--s-well) shadow-[0_12px_30px_rgb(0_0_0/0.35)]',
            ui.line
          )}
        >
          {loading ? (
            <span
              className={cn(
                'flex flex-1 items-center justify-center gap-2.5 text-[12px]',
                ui.xlight
              )}
            >
              <DotsSpinner /> Opening the browser
            </span>
          ) : (
            <>
              {/* Tab strip */}
              <div className="flex h-8 shrink-0 items-end gap-1 bg-(--s-card) px-1.5">
                <span
                  className={cn(
                    'mb-1 flex size-5 items-center justify-center',
                    radius.chip,
                    ui.fillTwo,
                    ui.xlight
                  )}
                >
                  <DropdownArrowIcon size={9} />
                </span>
                <span
                  className={cn(
                    'flex h-7 max-w-[180px] min-w-0 flex-1 items-center gap-1.5 rounded-t-[6px] px-2.5 text-[11px]',
                    ui.fillTwo
                  )}
                >
                  <NavGlyph d="M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm-6.5 6.5h13M8 1.5c1.8 1.8 2.6 4 2.6 6.5S9.8 12.7 8 14.5M8 1.5C6.2 3.3 5.4 5.5 5.4 8s.8 4.7 2.6 6.5" />
                  <span className="min-w-0 flex-1 truncate">{title}</span>
                  <CloseIcon
                    size={9}
                    className={ui.xlight}
                  />
                </span>
                <span className={cn('mb-1.5 px-1 text-[13px]', ui.xlight)}>
                  +
                </span>
              </div>
              {/* Address bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  onBrowser({ page: url.trim() })
                }}
                className={cn(
                  'flex h-9 shrink-0 items-center gap-2.5 px-2.5',
                  ui.fillTwo,
                  ui.xlight
                )}
              >
                <NavGlyph d="M10 3 5 8l5 5" />
                <NavGlyph d="m6 3 5 5-5 5" />
                <button
                  type="button"
                  aria-label="Reload"
                  onClick={() => setReloads((n) => n + 1)}
                  className="flex hover:text-(--s-text)"
                >
                  <ReloadIcon size={12} />
                </button>
                <span
                  className={cn(
                    'flex h-6 min-w-0 flex-1 items-center gap-1.5 rounded-full border bg-(--s-well) px-2.5 focus-within:border-(--s-action-line)',
                    ui.line
                  )}
                >
                  <NavGlyph d="M8 7.5v3.5M8 5h.01M8 1.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z" />
                  <input
                    value={url}
                    onChange={(e) => onBrowser({ url: e.target.value })}
                    onFocus={(e) => e.target.select()}
                    aria-label="Address"
                    className="min-w-0 flex-1 bg-transparent text-[11.5px] text-(--s-text) outline-none"
                  />
                  <NavGlyph d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6Z" />
                </span>
                <span className="hidden size-4 rounded-full border border-current sm:block" />
                <span className="hidden text-[13px] leading-none sm:block">
                  ⋮
                </span>
              </form>
              {/* Page */}
              <motion.div
                key={`${page}-${reloads}`}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-console-mono min-h-0 flex-1 overflow-auto bg-(--s-well) p-3 text-[11.5px] leading-[1.7]"
              >
                {dev && (
                  <>
                    <label
                      className={cn(
                        'mb-2 flex items-center gap-1.5 font-sans text-[11px]',
                        ui.xlight
                      )}
                    >
                      <input
                        type="checkbox"
                        defaultChecked
                        className="size-3 accent-(--s-action)"
                      />
                      Pretty-print
                    </label>
                    <pre className={cn('m-0 whitespace-pre-wrap', ui.light)}>
                      {'{\n  "input": "-0.00",\n  "cents": 0,\n  "ok": true\n}'}
                    </pre>
                  </>
                )}
              </motion.div>
            </>
          )}
        </div>
        {/* Dock */}
        <span
          aria-hidden="true"
          className="bg-plural-blue absolute bottom-2 flex size-7 items-center justify-center rounded-full shadow-[0_2px_8px_rgb(0_0_0/0.35)]"
        >
          <svg
            viewBox="0 0 16 16"
            width={15}
            height={15}
            fill="none"
            stroke="white"
            strokeWidth="1.3"
            strokeLinecap="round"
          >
            <circle
              cx="8"
              cy="8"
              r="6.25"
            />
            <path d="M1.75 8h12.5M8 1.75c1.7 1.7 2.5 3.8 2.5 6.25S9.7 12.55 8 14.25M8 1.75C6.3 3.45 5.5 5.55 5.5 8s.8 4.55 2.5 6.25" />
          </svg>
        </span>
      </div>
    </div>
  )
}
