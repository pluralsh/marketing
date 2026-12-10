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
  ArrowLeftIcon,
  CliIcon,
  FolderIcon,
  PrOpenIcon,
  WorkbenchIcon,
} from '../consoleIcons'
import {
  actionButton,
  Card,
  Check,
  Chip,
  Contours,
  Cursor,
  doneButton,
  radius,
  type ShotTheme,
  shotThemes,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { ClaudeMark, OpenAIMark } from './DevboxesShots'

/*
 * The Devboxes hero: a full app window you can use, not a snippet. Visitors
 * switch Board and List, open a session, steer the agent mid-task, take over
 * the terminal, and approve an egress request. Until they touch it, it plays
 * the same story on its own (open the fuzz session, steer it, approve the
 * blocked request) while it's on screen. See docs/product-shots.md.
 *
 * Data: the fuzz session (fancy-river, parseAmount) carries over from the
 * page's earlier shots, and "Fix Flow 500s" is the Workbenches demo
 * (PR #232 in pluralsh/plrl-cd-test). The other sessions, Devbox names and
 * PR #918 are illustrative.
 */

type Harness = 'claude' | 'codex' | 'opencode'
type Column = 'running' | 'needs' | 'review'

type Session = {
  id: string
  title: string
  box: string
  harness: Harness
  column: Column
  status: string
  task: string
  reply: string
  term: string[]
  diff?: { file: string; lines: string[] }
}

const sessions: Session[] = [
  {
    id: 'fuzz',
    title: 'Fuzz the ledger parser for 4 hours',
    box: 'fancy-river',
    harness: 'claude',
    column: 'running',
    status: 'Running for 3h 12m',
    task: 'Fuzz the ledger parser for 4 hours. Fix anything you find and open a PR.',
    reply:
      'Found a crasher: -0.00 in parseAmount. I fixed it, added a regression test and kept fuzzing.',
    term: [
      '$ go test -fuzz=FuzzParseAmount ./ledger',
      'fuzz: elapsed: 3h11m, execs: 413M (36k/sec)',
      'failure: parseAmount("-0.00") panicked',
      'wrote testdata/fuzz/FuzzParseAmount/9f1c2e',
      'fuzz: elapsed: 3h12m, execs: 418M (36k/sec)',
    ],
    diff: {
      file: 'ledger/amount.go',
      lines: [
        ' func parseAmount(s string) (Amount, error) {',
        '-\tv, err := strconv.ParseFloat(s, 64)',
        '+\tv, err := decimal.Parse(s)',
        '+\tif v.IsZero() {',
        '+\t\tv = decimal.Zero',
        '+\t}',
      ],
    },
  },
  {
    id: 'ingress',
    title: 'Upgrade ingress-nginx to 1.12 on staging',
    box: 'quiet-lake',
    harness: 'codex',
    column: 'running',
    status: 'Running helm diff',
    task: 'Upgrade ingress-nginx to 1.12 on staging and check every ingress still routes.',
    reply:
      'Two ingresses use an annotation 1.12 removes. Updating them before I apply the upgrade.',
    term: [
      '$ helm diff upgrade ingress-nginx ingress-nginx/ingress-nginx --version 4.12.0',
      'ingress-nginx-controller, Deployment (apps) has changed:',
      '-  image: registry.k8s.io/ingress-nginx/controller:v1.11.3',
      '+  image: registry.k8s.io/ingress-nginx/controller:v1.12.0',
    ],
  },
  {
    id: 'stripe',
    title: 'Bump stripe-go to v79',
    box: 'bold-pine',
    harness: 'opencode',
    column: 'needs',
    status: 'Wants to reach api.stripe.com',
    task: 'Bump stripe-go to v79 and fix anything that breaks.',
    reply:
      'The billing tests call api.stripe.com, which isn’t on this Devbox’s allow list. Can I reach it?',
    term: [
      '$ go get github.com/stripe/stripe-go/v79',
      '$ go test ./billing/...',
      'blocked: egress to api.stripe.com needs approval',
    ],
  },
  {
    id: 'flow',
    title: 'Fix Flow 500s on demo-prod',
    box: 'calm-reef',
    harness: 'claude',
    column: 'review',
    status: 'PR #232 ready',
    task: 'Fix the Flow 500s on demo-prod.',
    reply:
      'The /ping handler raised on 1 in 3 calls. I removed the exception and opened PR #232.',
    term: ['$ curl -s localhost:8080/ping', '{"status": "ok"}'],
  },
  {
    id: 'compose',
    title: 'Add a Compose stack for payments e2e',
    box: 'swift-fern',
    harness: 'codex',
    column: 'review',
    status: 'PR #918 merged',
    task: 'Add a Compose stack so the payments e2e tests run locally.',
    reply:
      'Added docker-compose.e2e.yml with postgres, redis and payments-api. The e2e suite passes.',
    term: [
      '$ docker compose -f docker-compose.e2e.yml up -d',
      '✔ Container postgres      Started',
      '✔ Container redis         Started',
      '✔ Container payments-api  Started',
    ],
  },
]

const steer = {
  ask: 'Also fuzz parseCurrency while you’re at it',
  reply: 'On it. I added FuzzParseCurrency and I’m running both targets.',
  term: [
    '$ go test -fuzz=FuzzParseCurrency ./ledger',
    'fuzz: elapsed: 0m04s, execs: 146k (36k/sec)',
  ],
}

const stripeApproved = [
  'egress approved: api.stripe.com',
  '$ go test ./billing/...',
  'ok   billing  2.41s',
]

const columns: { id: Column; label: string }[] = [
  { id: 'running', label: 'Running' },
  { id: 'needs', label: 'Needs you' },
  { id: 'review', label: 'Ready for review' },
]

const harnessNames: Record<Harness, string> = {
  claude: 'Claude Code',
  codex: 'Codex',
  opencode: 'OpenCode',
}

function HarnessMark({
  harness,
  size = 12,
}: {
  harness: Harness
  size?: number
}) {
  if (harness === 'claude') return <ClaudeMark size={size} />
  if (harness === 'codex') return <OpenAIMark size={size} />
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={cn(
        'font-console-mono inline-flex shrink-0 items-center justify-center border text-[8px] leading-none',
        radius.chip,
        ui.line
      )}
    >
      &gt;
    </span>
  )
}

/* ── State ────────────────────────────────────────────────────────────── */

type Msg = { from: 'you' | 'agent'; text: string }

type DemoState = {
  view: 'board' | 'list'
  open: string | null
  approved: boolean
  steered: boolean
  extra: Record<string, Msg[]>
  draft: string
  typing: boolean
  takeover: boolean
  yourCommands: string[]
  tab: 'terminal' | 'changes'
}

const initial: DemoState = {
  view: 'board',
  open: null,
  approved: false,
  steered: false,
  extra: {},
  draft: '',
  typing: false,
  takeover: false,
  yourCommands: [],
  tab: 'terminal',
}

/** Where each session sits now, after approvals. */
function placed(session: Session, s: DemoState) {
  if (session.id === 'stripe' && s.approved)
    return {
      column: 'running' as Column,
      status: 'Approved, running tests',
    }
  if (session.id === 'fuzz' && s.steered)
    return { column: 'running' as Column, status: 'Fuzzing 2 targets' }
  return { column: session.column, status: session.status }
}

/*
 * Autoplay script, one entry per step: how long to hold it, what the
 * cursor points at (a data-demo target) and what changes when it lands.
 */
type Step = {
  ms: number
  target?: string
  press?: boolean
  apply?: (s: DemoState) => DemoState
}

const script: Step[] = [
  { ms: 1600, target: 'card-fuzz' },
  { ms: 700, target: 'card-fuzz', press: true },
  { ms: 2400, target: 'card-fuzz', apply: (s) => ({ ...s, open: 'fuzz' }) },
  { ms: 1300, target: 'suggest' },
  {
    ms: 900,
    target: 'send',
    apply: (s) => ({ ...s, draft: steer.ask }),
  },
  {
    ms: 1300,
    target: 'send',
    press: true,
    apply: (s) => ({ ...s, draft: '', typing: true }),
  },
  {
    ms: 2600,
    target: 'send',
    apply: (s) => ({ ...s, typing: false, steered: true }),
  },
  { ms: 900, target: 'back' },
  { ms: 1400, target: 'approve-stripe', apply: (s) => ({ ...s, open: null }) },
  { ms: 700, target: 'approve-stripe', press: true },
  {
    ms: 3200,
    target: 'approve-stripe',
    apply: (s) => ({ ...s, approved: true }),
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function DevboxDesktop({
  theme = 'light',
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
  const [width, setWidth] = useState(900)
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

  // Autoplay: step through the script while on screen, then start over.
  useEffect(() => {
    if (!auto || !inView) return
    const current = script[step]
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
    }, current.ms)
    return () => clearTimeout(timer)
  }, [auto, inView, step])

  // Point the cursor at the current step's target.
  useLayoutEffect(() => {
    if (!auto) return
    const win = winRef.current
    const target = script[step].target
    const el = target && win?.querySelector(`[data-demo="${target}"]`)
    if (!win || !el) return
    const w = win.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setCursor({
      left: `${r.left - w.left + Math.min(r.width * 0.5, 60)}px`,
      top: `${r.top - w.top + r.height * 0.55}px`,
    })
  }, [auto, step, s.open, width])

  /** Any real input takes over from autoplay. */
  const act = (change: (s: DemoState) => DemoState) => {
    setPinned(true)
    setS(change)
  }

  const wide = width >= 680
  const canBoard = width - (wide ? 172 : 0) >= 500
  const board = s.view === 'board' && canBoard
  const open = sessions.find((x) => x.id === s.open) ?? null

  const send = (text: string) => {
    const t = text.trim()
    if (!t || !open) return
    const id = open.id
    if (id === 'fuzz' && t === steer.ask && !s.steered) {
      act((p) => ({ ...p, draft: '', typing: true }))
      setTimeout(
        () => setS((p) => ({ ...p, typing: false, steered: true })),
        1100
      )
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
                text: 'Got it. I’ve added that to the plan and I’ll keep going.',
              },
            ],
          },
        })),
      1100
    )
  }

  return (
    <div
      ref={stageRef}
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className={cn(
        'font-console relative overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) p-[clamp(12px,3vw,36px)] text-(--s-text)',
        className
      )}
    >
      <Contours />
      <div
        ref={winRef}
        role="group"
        aria-label="Interactive Devboxes demo"
        className={cn(
          'relative flex flex-col overflow-hidden border text-[13px] shadow-(--s-glow)',
          radius.card,
          ui.card,
          wide ? 'h-[580px]' : 'min-h-[540px]'
        )}
      >
        <TitleBar />
        <div className="flex min-h-0 flex-1">
          {wide && (
            <Sidebar
              s={s}
              onOpen={(id) => act((p) => ({ ...p, open: id }))}
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            {open ? (
              <Detail
                session={open}
                s={s}
                wide={wide}
                onBack={() => act((p) => ({ ...p, open: null }))}
                onDraft={(draft) => act((p) => ({ ...p, draft }))}
                onSend={send}
                onApprove={() => act((p) => ({ ...p, approved: true }))}
                onTab={(tab) => act((p) => ({ ...p, tab }))}
                onTakeover={() =>
                  act((p) => ({ ...p, takeover: !p.takeover, tab: 'terminal' }))
                }
                onCommand={(cmd) =>
                  act((p) => ({
                    ...p,
                    yourCommands: [...p.yourCommands, cmd],
                  }))
                }
              />
            ) : (
              <Sessions
                s={s}
                board={board}
                canBoard={canBoard}
                onView={(view) => act((p) => ({ ...p, view }))}
                onOpen={(id) => act((p) => ({ ...p, open: id }))}
                onApprove={() => act((p) => ({ ...p, approved: true }))}
              />
            )}
          </div>
        </div>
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

function TitleBar() {
  return (
    <div
      className={cn(
        'flex h-10 shrink-0 items-center gap-3 border-b px-3.5',
        ui.line,
        ui.fill
      )}
    >
      <span
        aria-hidden="true"
        className="flex gap-1.5"
      >
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2.5 rounded-full bg-(--s-line-strong)"
          />
        ))}
      </span>
      <span className="font-semibold">Devboxes</span>
      <span className="ml-auto flex items-center gap-2">
        <span className={cn('hidden text-[12px] sm:inline', ui.xlight)}>
          Workbench
        </span>
        <Chip>demo-workbench</Chip>
      </span>
    </div>
  )
}

/* ── Sidebar ─────────────────────────────────────────────────────────── */

const dotTone: Record<Column, string> = {
  running: 'bg-(--s-info-line)',
  needs: 'bg-(--s-warning-line)',
  review: 'bg-(--s-success-line)',
}

function Sidebar({
  s,
  onOpen,
}: {
  s: DemoState
  onOpen: (id: string) => void
}) {
  return (
    <nav
      aria-label="Demo navigation"
      className={cn(
        'flex w-[172px] shrink-0 flex-col gap-4 border-r p-3',
        ui.line,
        ui.fill
      )}
    >
      <span
        className={cn(
          'flex items-center gap-2 px-2.5 py-1.5 text-[12px] font-semibold',
          radius.inner,
          actionButton
        )}
      >
        <AddIcon size={12} /> New Devbox
      </span>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[12px]">
        {[
          { label: 'Sessions', icon: <CliIcon size={13} />, on: true },
          { label: 'Workbenches', icon: <WorkbenchIcon size={13} /> },
          { label: 'Repositories', icon: <FolderIcon size={13} /> },
        ].map((item) => (
          <li
            key={item.label}
            className={cn(
              'flex items-center gap-2 px-2.5 py-1.5',
              radius.inner,
              item.on ? cn(ui.fillTwo, 'font-semibold') : ui.light
            )}
          >
            {item.icon}
            {item.label}
          </li>
        ))}
      </ul>
      <div className="flex min-h-0 flex-col gap-1">
        <span className={cn('px-2.5 text-[11px] font-semibold', ui.xlight)}>
          Recent
        </span>
        {sessions.map((session) => {
          const { column } = placed(session, s)
          return (
            <button
              key={session.id}
              type="button"
              onClick={() => onOpen(session.id)}
              className={cn(
                'flex items-center gap-2 px-2.5 py-1.5 text-left text-[12px] transition-colors hover:bg-(--s-fill2)',
                radius.inner,
                s.open === session.id && cn(ui.fillTwo, 'font-semibold')
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'size-1.5 shrink-0 rounded-full transition-colors',
                  dotTone[column]
                )}
              />
              <span className="truncate">{session.title}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ── Sessions: board and list ────────────────────────────────────────── */

function StatusIcon({ column }: { column: Column }) {
  if (column === 'running') return <Spinner />
  if (column === 'needs')
    return (
      <span
        aria-hidden="true"
        className="size-2 rounded-full bg-(--s-warning-line)"
      />
    )
  return (
    <PrOpenIcon
      size={12}
      className="text-(--s-success)"
    />
  )
}

function Sessions({
  s,
  board,
  canBoard,
  onView,
  onOpen,
  onApprove,
}: {
  s: DemoState
  board: boolean
  canBoard: boolean
  onView: (view: DemoState['view']) => void
  onOpen: (id: string) => void
  onApprove: () => void
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          'flex flex-wrap items-center gap-2.5 border-b px-4 py-3',
          ui.line
        )}
      >
        <span className="font-semibold">Sessions</span>
        {canBoard && (
          <span
            role="group"
            aria-label="View"
            className={cn(
              'flex border p-0.5 text-[12px]',
              radius.inner,
              ui.line,
              ui.fill
            )}
          >
            {(['board', 'list'] as const).map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={s.view === view}
                onClick={() => onView(view)}
                className={cn(
                  'px-2.5 py-0.5 capitalize transition-colors',
                  radius.chip,
                  s.view === view
                    ? cn(ui.card, 'font-semibold shadow-sm')
                    : ui.xlight
                )}
              >
                {view}
              </button>
            ))}
          </span>
        )}
        <span className="ml-auto hidden gap-1.5 sm:flex">
          {['Harness', 'Cluster'].map((f) => (
            <span
              key={f}
              className={cn(
                'border px-2 py-0.5 text-[12px]',
                radius.inner,
                ui.line,
                ui.light
              )}
            >
              {f}
            </span>
          ))}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {board ? (
          <div className="grid grid-cols-3 gap-3">
            {columns.map((col) => {
              const items = sessions.filter(
                (x) => placed(x, s).column === col.id
              )
              return (
                <div
                  key={col.id}
                  className="flex min-w-0 flex-col gap-2"
                >
                  <span className="flex items-center gap-2 px-1 text-[12px] font-semibold">
                    <StatusIcon column={col.id} />
                    {col.label}
                    <span className={ui.xlight}>{items.length}</span>
                  </span>
                  <AnimatePresence initial={false}>
                    {items.map((session) => (
                      <motion.div
                        key={session.id}
                        layout
                        layoutId={`card-${session.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                      >
                        <SessionCard
                          session={session}
                          s={s}
                          onOpen={onOpen}
                          onApprove={onApprove}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col p-0">
            {sessions.map((session) => (
              <SessionRow
                key={session.id}
                session={session}
                s={s}
                onOpen={onOpen}
                onApprove={onApprove}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ApproveButton({
  approved,
  onApprove,
}: {
  approved: boolean
  onApprove: () => void
}) {
  return (
    <button
      type="button"
      data-demo="approve-stripe"
      disabled={approved}
      onClick={onApprove}
      className={cn(
        'relative z-10 flex shrink-0 items-center gap-1 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap transition-colors',
        radius.inner,
        approved ? doneButton : actionButton
      )}
    >
      {approved ? (
        <>
          <Check className="size-3" /> Approved
        </>
      ) : (
        'Approve'
      )}
    </button>
  )
}

function SessionCard({
  session,
  s,
  onOpen,
  onApprove,
}: {
  session: Session
  s: DemoState
  onOpen: (id: string) => void
  onApprove: () => void
}) {
  const { column, status } = placed(session, s)
  return (
    <div
      data-demo={`card-${session.id}`}
      className={cn(
        'relative flex flex-col gap-2 border p-3 transition-colors hover:border-(--s-line-strong)',
        radius.card,
        ui.card
      )}
    >
      <span className={cn('flex items-center gap-1.5 text-[11px]', ui.xlight)}>
        <HarnessMark harness={session.harness} />
        <span className="font-console-mono truncate">{session.box}</span>
      </span>
      <button
        type="button"
        onClick={() => onOpen(session.id)}
        className="text-left leading-snug font-semibold after:absolute after:inset-0"
      >
        {session.title}
      </button>
      <span className="flex items-center gap-2 text-[12px]">
        <span className="flex shrink-0">
          <StatusIcon column={column} />
        </span>
        <span className={cn('min-w-0 truncate', ui.xlight)}>{status}</span>
      </span>
      {session.id === 'stripe' && (
        <span className="flex">
          <ApproveButton
            approved={s.approved}
            onApprove={onApprove}
          />
        </span>
      )}
    </div>
  )
}

function SessionRow({
  session,
  s,
  onOpen,
  onApprove,
}: {
  session: Session
  s: DemoState
  onOpen: (id: string) => void
  onApprove: () => void
}) {
  const { column, status } = placed(session, s)
  return (
    <li
      data-demo={`card-${session.id}`}
      className={cn(
        'relative flex items-center gap-3 border-b px-2 py-2.5 last:border-b-0',
        ui.line
      )}
    >
      <span className="flex w-3 shrink-0 justify-center">
        <StatusIcon column={column} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <button
          type="button"
          onClick={() => onOpen(session.id)}
          className="truncate text-left font-semibold after:absolute after:inset-0"
        >
          {session.title}
        </button>
        <span
          className={cn('flex items-center gap-1.5 text-[12px]', ui.xlight)}
        >
          <HarnessMark harness={session.harness} />
          <span className="truncate">{status}</span>
        </span>
      </span>
      {session.id === 'stripe' && (
        <ApproveButton
          approved={s.approved}
          onApprove={onApprove}
        />
      )}
    </li>
  )
}

/* ── Session detail: chat, terminal, changes ─────────────────────────── */

function Detail({
  session,
  s,
  wide,
  onBack,
  onDraft,
  onSend,
  onApprove,
  onTab,
  onTakeover,
  onCommand,
}: {
  session: Session
  s: DemoState
  wide: boolean
  onBack: () => void
  onDraft: (draft: string) => void
  onSend: (text: string) => void
  onApprove: () => void
  onTab: (tab: DemoState['tab']) => void
  onTakeover: () => void
  onCommand: (cmd: string) => void
}) {
  const isFuzz = session.id === 'fuzz'
  const messages: Msg[] = [
    { from: 'you', text: session.task },
    { from: 'agent', text: session.reply },
    ...(isFuzz && s.steered
      ? [
          { from: 'you' as const, text: steer.ask },
          { from: 'agent' as const, text: steer.reply },
        ]
      : []),
    ...(s.extra[session.id] ?? []),
  ]
  const term = [
    ...session.term,
    ...(isFuzz && s.steered ? steer.term : []),
    ...(session.id === 'stripe' && s.approved ? stripeApproved : []),
  ]

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        className={cn(
          'flex flex-wrap items-center gap-2.5 border-b px-4 py-2.5',
          ui.line
        )}
      >
        <button
          type="button"
          data-demo="back"
          onClick={onBack}
          className={cn(
            'flex shrink-0 items-center gap-1.5 px-1.5 py-1 text-[12px] transition-colors hover:bg-(--s-fill2)',
            radius.inner,
            ui.light
          )}
        >
          <ArrowLeftIcon size={12} />
          {wide ? 'Sessions' : <span className="sr-only">Sessions</span>}
        </button>
        <span
          className={cn(
            'min-w-0 flex-1 font-semibold',
            wide ? 'truncate' : 'leading-snug'
          )}
        >
          {session.title}
        </span>
        {wide && (
          <Chip>
            <HarnessMark harness={session.harness} />
            {harnessNames[session.harness]}
          </Chip>
        )}
        {wide && (
          <Chip>
            <span className="font-console-mono font-normal">{session.box}</span>
          </Chip>
        )}
      </div>
      <div
        className={cn('flex min-h-0 flex-1', wide ? 'flex-row' : 'flex-col')}
      >
        <Chat
          session={session}
          messages={messages}
          s={s}
          wide={wide}
          onDraft={onDraft}
          onSend={onSend}
          onApprove={onApprove}
        />
        <Workspace
          session={session}
          term={term}
          s={s}
          wide={wide}
          onTab={onTab}
          onTakeover={onTakeover}
          onCommand={onCommand}
        />
      </div>
    </div>
  )
}

function Chat({
  session,
  messages,
  s,
  wide,
  onDraft,
  onSend,
  onApprove,
}: {
  session: Session
  messages: Msg[]
  s: DemoState
  wide: boolean
  onDraft: (draft: string) => void
  onSend: (text: string) => void
  onApprove: () => void
}) {
  const listRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, s.typing])

  const suggest = session.id === 'fuzz' && !s.steered

  return (
    <div
      className={cn(
        'flex min-h-0 min-w-0 flex-col',
        wide ? 'w-[46%] border-r' : 'border-b',
        ui.line
      )}
    >
      <div
        ref={listRef}
        className={cn(
          'flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-3.5',
          !wide && 'max-h-[300px]'
        )}
      >
        {messages.map((m, i) =>
          m.from === 'you' ? (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'm-0 ml-6 self-end px-3 py-2 text-[12.5px] leading-snug',
                radius.card,
                ui.fillTwo
              )}
            >
              {m.text}
            </motion.p>
          ) : (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-1.5"
            >
              <span className="flex items-center gap-1.5 text-[11px] font-semibold">
                <HarnessMark harness={session.harness} />
                {harnessNames[session.harness]}
              </span>
              <p className={cn('m-0 text-[12.5px] leading-snug', ui.light)}>
                {m.text}
              </p>
              {session.id === 'stripe' && i === 1 && (
                <span className="flex items-center gap-2">
                  <ApproveButton
                    approved={s.approved}
                    onApprove={onApprove}
                  />
                  <span className={cn('text-[11px]', ui.xlight)}>
                    {s.approved
                      ? 'Added to the allow list for this session'
                      : 'Egress request'}
                  </span>
                </span>
              )}
            </motion.div>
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
      <form
        onSubmit={(e) => {
          e.preventDefault()
          onSend(s.draft)
        }}
        className={cn('flex flex-col gap-2 border-t p-3', ui.line)}
      >
        {suggest && (
          <button
            type="button"
            data-demo="suggest"
            onClick={() => onDraft(steer.ask)}
            className={cn(
              'self-start border px-2 py-0.5 text-left text-[11px] transition-colors hover:bg-(--s-fill2)',
              radius.chip,
              ui.line,
              ui.light
            )}
          >
            {steer.ask}
          </button>
        )}
        <span
          className={cn(
            'flex items-center gap-2 border py-1 pr-1 pl-3 focus-within:border-(--s-action-line)',
            radius.inner,
            ui.line,
            ui.fill
          )}
        >
          <input
            value={s.draft}
            onChange={(e) => onDraft(e.target.value)}
            placeholder="Guide the agent"
            aria-label="Message the agent"
            className="min-w-0 flex-1 bg-transparent text-[12.5px] outline-none placeholder:text-(--s-faint)"
          />
          <button
            type="submit"
            data-demo="send"
            className={cn(
              'shrink-0 px-2.5 py-1 text-[12px] font-semibold',
              radius.inner,
              actionButton
            )}
          >
            Send
          </button>
        </span>
      </form>
    </div>
  )
}

function Workspace({
  session,
  term,
  s,
  wide,
  onTab,
  onTakeover,
  onCommand,
}: {
  session: Session
  term: string[]
  s: DemoState
  wide: boolean
  onTab: (tab: DemoState['tab']) => void
  onTakeover: () => void
  onCommand: (cmd: string) => void
}) {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(reduced ? term.length : 0)
  const [cmd, setCmd] = useState('')

  // Stream terminal lines in, a few hundred ms apart.
  useEffect(() => {
    if (reduced) {
      setShown(term.length)
      return
    }
    if (shown >= term.length) return
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 250 : 420)
    return () => clearTimeout(t)
  }, [shown, term.length, reduced])

  const tabs = session.diff
    ? (['terminal', 'changes'] as const)
    : (['terminal'] as const)
  const tab = session.diff ? s.tab : 'terminal'

  return (
    <div
      className={cn(
        'flex min-h-0 min-w-0 flex-1 flex-col',
        !wide && 'min-h-[200px]'
      )}
    >
      <div
        className={cn(
          'flex items-center gap-1 border-b px-3 py-2 text-[12px]',
          ui.line
        )}
      >
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => onTab(t)}
            className={cn(
              'px-2 py-0.5 capitalize transition-colors',
              radius.inner,
              tab === t ? cn(ui.fillTwo, 'font-semibold') : ui.xlight
            )}
          >
            {t}
          </button>
        ))}
        <button
          type="button"
          onClick={onTakeover}
          className={cn(
            'ml-auto shrink-0 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
            radius.inner,
            s.takeover ? doneButton : actionButton
          )}
        >
          {s.takeover ? 'Hand back to agent' : 'Take over terminal'}
        </button>
      </div>
      <div className="font-console-mono min-h-0 flex-1 overflow-y-auto bg-(--s-well) px-3.5 py-3 text-[11px] leading-[1.75]">
        {tab === 'changes' && session.diff ? (
          <>
            <div className={cn('pb-1.5', ui.xlight)}>{session.diff.file}</div>
            {session.diff.lines.map((line, i) => (
              <div
                key={i}
                className={cn(
                  'px-1.5 whitespace-pre',
                  line.startsWith('+') &&
                    'bg-(--s-success-bg) text-(--s-success)',
                  line.startsWith('-') && 'bg-(--s-danger-bg) text-(--s-danger)'
                )}
              >
                {line.replace(/\t/g, '  ')}
              </div>
            ))}
          </>
        ) : (
          <>
            {term.slice(0, shown).map((line, i) => (
              <motion.div
                key={i}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                className={cn(
                  'truncate',
                  line.startsWith('$')
                    ? 'text-(--s-text)'
                    : line.startsWith('failure') || line.startsWith('blocked')
                      ? 'text-(--s-danger)'
                      : ui.xlight
                )}
              >
                {line}
              </motion.div>
            ))}
            {s.yourCommands.map((c, i) => (
              <div
                key={`you-${i}`}
                className="truncate text-(--s-action)"
              >
                $ {c}
              </div>
            ))}
            {s.takeover ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (cmd.trim()) onCommand(cmd.trim())
                  setCmd('')
                }}
                className="mt-1 flex items-center gap-1.5"
              >
                <span className="text-(--s-action)">$</span>
                <input
                  autoFocus
                  value={cmd}
                  onChange={(e) => setCmd(e.target.value)}
                  aria-label="Terminal command"
                  placeholder="You’re driving. The agent is paused."
                  className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-(--s-faint)"
                />
              </form>
            ) : (
              shown >= term.length &&
              placed(session, s).column === 'running' && (
                <span
                  aria-hidden="true"
                  className="mt-1 inline-block h-3 w-1.5 animate-pulse bg-(--s-muted)"
                />
              )
            )}
          </>
        )}
      </div>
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
            {steer.ask}
          </p>
          <p className={cn('m-0', ui.light)}>{steer.reply}</p>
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
