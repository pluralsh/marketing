'use client'

import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/utils/cn'

import { PrOpenIcon, WorkbenchIcon } from './consoleIcons'
import {
  agentFrame,
  Card,
  Chip,
  Connector,
  Cursor,
  actionButton,
  doneButton,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from './shotKit'
import {
  ClockIcon,
  LinearLogo,
  PagerDutyLogo,
  SlackLogo,
} from './integrationLogos'
import { useLoopPhase } from './useLoopPhase'

/*
 * Focused, animated snippets of the Plural console for marketing pages.
 * Colors and chips follow @pluralsh/design-system (see
 * public/workbench-demo/styles.css); examples come from the Workbenches demo.
 * Each snippet shows one idea, not the whole UI.
 */

const diff = [
  { kind: 'ctx', text: '@app.get("/ping")' },
  { kind: 'del', text: '    epoch_second = int(time.time())' },
  { kind: 'del', text: '    if epoch_second % 3 == 0:' },
  { kind: 'del', text: '        raise Exception("unknown internal error")' },
  { kind: 'add', text: '    return {"status": "ok"}' },
] as const

/**
 * Hero: the agent's fix arrives as a PR and waits for a human. Diff lines
 * stream in, your cursor approves it. Visitors can click Approve themselves.
 */
export function PrApprovalSnippet({ theme }: { theme?: ShotTheme } = {}) {
  const APPROVE = diff.length + 2
  const { ref, phase, setPhase } = useLoopPhase(APPROVE + 1, {
    stepMs: 700,
    holdMs: 3200,
  })
  const approved = phase >= APPROVE

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      {/* Alert → agent → PR, joined like a flow. */}
      {/* Every card in the flow is full width; status chips sit on the right. */}
      <Card>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <span className="truncate font-semibold">Flow 500s</span>
          <span className={cn('truncate', ui.xlight)}>demo-prod</span>
          <span className="ml-auto">
            <Chip tone="danger">Firing</Chip>
          </span>
        </div>
      </Card>
      <Connector />
      <Card className={agentFrame}>
        <div className="flex items-center gap-2.5 px-4 py-3">
          <WorkbenchIcon size={14} />
          <span className="truncate font-semibold">demo-workbench</span>
          <span className="ml-auto">
            {phase > diff.length ? (
              <Chip tone="success">Done in 9m</Chip>
            ) : (
              <Chip tone="info">
                <Spinner /> Running
              </Chip>
            )}
          </span>
        </div>
      </Card>
      <Connector />
      <Card>
        <div
          className={cn('flex items-start gap-3 border-b px-4 py-3.5', ui.line)}
        >
          <span
            className={cn(
              'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[6px]',
              ui.fillTwo
            )}
          >
            <PrOpenIcon size={14} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="m-0 leading-snug font-semibold">
              fix(flow-test): remove conditional exception in /ping handler
            </p>
            <p
              className={cn(
                'font-console-mono m-0 mt-0.5 text-[11px]',
                ui.xlight
              )}
            >
              pluralsh/plrl-cd-test #232
            </p>
          </div>
          <Chip tone={approved ? 'info' : 'success'}>
            {approved ? 'Approved' : 'Open'}
          </Chip>
        </div>
        <div className="px-4 py-3">
          <div className="font-console-mono mb-2 flex items-center gap-2 text-[11px]">
            <span className="text-[#747AF6]">●</span>
            <span className={ui.light}>plrl/fix-ping-500s</span>
            <span className="text-(--s-success)">+1</span>
            <span className="text-(--s-danger)">−3</span>
          </div>
          <div
            className={cn(
              'font-console-mono rounded-[6px] py-1.5 text-[11px] leading-[1.7]',
              'bg-(--s-well)'
            )}
          >
            {diff.map((line, i) => (
              <motion.div
                key={i}
                initial={false}
                animate={{ opacity: phase > i ? 1 : 0.15 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  'truncate px-3',
                  line.kind === 'del' && 'bg-(--s-danger-bg) text-(--s-danger)',
                  line.kind === 'add' &&
                    'bg-(--s-success-bg) text-(--s-success)',
                  line.kind === 'ctx' && ui.light
                )}
              >
                {line.kind === 'del' ? '- ' : line.kind === 'add' ? '+ ' : '  '}
                {line.text}
              </motion.div>
            ))}
          </div>
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3',
            ui.line
          )}
        >
          <span className={cn('text-[12px]', ui.xlight)}>
            {approved
              ? 'Recorded in the audit log'
              : 'Nothing merges without you'}
          </span>
          <button
            type="button"
            onClick={() => setPhase(APPROVE)}
            disabled={approved}
            className={cn(
              'inline-flex min-h-8 cursor-pointer items-center rounded-[6px] px-3 text-[12px] font-semibold transition-colors',
              approved ? cn('cursor-default', doneButton) : actionButton
            )}
          >
            {approved ? '✓ Approved' : 'Approve'}
          </button>
        </div>
      </Card>
      <Cursor
        at={
          phase >= diff.length + 1
            ? { left: 'calc(100% - 64px)', top: 'calc(100% - 22px)' }
            : { left: '58%', top: '30%' }
        }
        pressed={phase === APPROVE}
      />
    </SnippetStage>
  )
}

const statusColumn = 'w-[104px] justify-center'

const upgradeChecks = [
  { name: 'Deprecated APIs', done: '3 fixed by PR' },
  { name: 'Add-on compatibility', done: '12 of 12 ready' },
  { name: 'Cloud provider insights', done: 'No blockers' },
]

/** Upgrade Assistant: prep checks resolve, then the upgrade unlocks. */
export function UpgradePrepSnippet({ theme }: { theme?: ShotTheme } = {}) {
  const { ref, phase } = useLoopPhase(upgradeChecks.length + 1)
  const ready = phase > upgradeChecks.length

  return (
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
          <span className="font-semibold">prod-us-east</span>
          <span className={cn('font-console-mono text-[11px]', ui.xlight)}>
            EKS
          </span>
          <span className="ml-auto">
            <Chip tone="info">1.32 → 1.33</Chip>
          </span>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {upgradeChecks.map((check, i) => {
            const done = phase > i
            return (
              <li
                key={check.name}
                className="flex items-center justify-between gap-3"
              >
                <span className={ui.light}>{check.name}</span>
                {/* Chips in a column share one width so they line up. */}
                {done ? (
                  <Chip
                    tone="success"
                    className={statusColumn}
                  >
                    {check.done}
                  </Chip>
                ) : (
                  <Chip className={statusColumn}>
                    <Spinner /> Checking
                  </Chip>
                )}
              </li>
            )
          })}
        </ul>
        <div className="px-4">
          <div className={cn('h-1 overflow-hidden rounded-full', ui.fillTwo)}>
            <motion.div
              initial={false}
              animate={{
                width: `${(Math.min(phase, upgradeChecks.length) / upgradeChecks.length) * 100}%`,
              }}
              transition={{ duration: 0.5 }}
              className="h-full bg-[#17E8A0]"
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3.5">
          <span className={cn('text-[12px]', ui.xlight)}>
            {ready ? 'Ready to upgrade' : 'Preparing upgrade'}
          </span>
          <span
            className={cn(
              'inline-flex min-h-8 items-center rounded-[6px] px-3 text-[12px] font-semibold transition-colors duration-300',
              ready
                ? actionButton
                : 'border border-transparent bg-(--s-fill2) text-(--s-faint)'
            )}
          >
            Start upgrade
          </span>
        </div>
      </Card>
    </SnippetStage>
  )
}

const sentinelClusters = [
  'prod-us-east',
  'prod-us-west',
  'prod-eu',
  'prod-ap',
  'staging',
  'dev',
]
const FAILING = 3

/** Sentinels: checks sweep the fleet and catch one regression. */
export function SentinelSweepSnippet({ theme }: { theme?: ShotTheme } = {}) {
  const { ref, phase } = useLoopPhase(sentinelClusters.length + 1, {
    stepMs: 550,
    holdMs: 3400,
  })
  const caught = phase > sentinelClusters.length

  return (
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
          <span className="font-semibold">post-upgrade-checks</span>
        </div>
        <div className="grid grid-cols-2 gap-2 p-4 sm:grid-cols-3">
          {sentinelClusters.map((cluster, i) => {
            const ran = phase > i
            const failed = ran && i === FAILING
            return (
              <div
                key={cluster}
                className={cn(
                  'flex flex-col gap-1.5 rounded-[6px] border px-2.5 py-2 transition-colors duration-300',
                  failed
                    ? 'border-(--s-danger-line) bg-(--s-danger-bg)'
                    : cn(ui.line, ui.fill)
                )}
              >
                <span className="font-console-mono truncate text-[11px]">
                  {cluster}
                </span>
                <span
                  className={cn(
                    'flex items-center gap-1.5 text-[11px]',
                    !ran && ui.xlight,
                    ran && !failed && 'text-(--s-success)',
                    failed && 'text-(--s-danger)'
                  )}
                >
                  {ran ? (
                    failed ? (
                      '✕ 1 failing'
                    ) : (
                      '✓ 42 passed'
                    )
                  ) : (
                    <>
                      <Spinner /> running
                    </>
                  )}
                </span>
              </div>
            )
          })}
        </div>
        <AnimatePresence initial={false}>
          {caught && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={cn('border-t', ui.line)}
            >
              <div className="flex items-start justify-between gap-3 px-4 py-3">
                <span className={cn('leading-snug', ui.light)}>
                  <span className="font-semibold text-(--s-text)">
                    AI log review:
                  </span>{' '}
                  ingress 5xx above your rule on prod-ap
                </span>
                <Chip tone="warning">Rollout paused</Chip>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </SnippetStage>
  )
}

const triggers = [
  {
    source: 'Linear',
    Logo: LinearLogo,
    channel: 'Linear incidents',
    event: 'PLAT-482 labeled cve',
    job: 'Patch openssl base image',
  },
  {
    source: 'Slack',
    Logo: SlackLogo,
    channel: '#eng',
    event: '@plural why is checkout slow?',
    job: 'Investigate checkout latency',
  },
  {
    source: 'PagerDuty',
    Logo: PagerDutyLogo,
    channel: 'PagerDuty primary',
    event: '[FIRING] Flow 500s on demo-prod',
    job: 'Investigate Flow 500s',
  },
  {
    source: 'Schedule',
    Logo: ClockIcon,
    channel: '0 18 * * *',
    event: 'Daily at 18:00',
    job: 'EKS cost estimation',
  },
]

/**
 * Workbenches: the same workbench picks up work from wherever it starts.
 * Cycles through triggers; visitors can click a source to see it.
 */
export function TriggerSnippet({ theme }: { theme?: ShotTheme } = {}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    if (!inView || reduced || pinned) return
    const timer = setTimeout(
      () => setActive((a) => (a + 1) % triggers.length),
      3600
    )
    return () => clearTimeout(timer)
  }, [active, inView, reduced, pinned])

  const trigger = triggers[active]!

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div
        role="tablist"
        aria-label="Trigger source"
        className={cn(
          'mb-3 flex w-fit max-w-full flex-wrap gap-1 border p-1',
          radius.card,
          ui.card
        )}
      >
        {triggers.map((t, i) => (
          <button
            key={t.source}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => {
              setActive(i)
              setPinned(true)
            }}
            className={cn(
              'flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold transition-colors',
              radius.inner,
              i === active
                ? 'bg-(--s-fill2) text-(--s-text)'
                : 'text-(--s-muted) hover:text-(--s-text)'
            )}
          >
            <t.Logo size={13} />
            {t.source}
          </button>
        ))}
      </div>
      <Card>
        <AnimatePresence mode="wait">
          <motion.div
            key={trigger.source}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
          >
            <div className={cn('border-b px-4 py-3', ui.line)}>
              <p
                className={cn(
                  'm-0 flex items-center gap-1.5 text-[12px]',
                  ui.xlight
                )}
              >
                <trigger.Logo size={12} />
                <span
                  className={
                    trigger.source === 'Schedule' ? 'font-console-mono' : ''
                  }
                >
                  {trigger.channel}
                </span>
              </p>
              <p className="m-0 mt-1">{trigger.event}</p>
            </div>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-[6px]',
                  ui.fillTwo
                )}
              >
                <WorkbenchIcon size={14} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate font-semibold">{trigger.job}</p>
                <p className={cn('m-0 text-[12px]', ui.xlight)}>
                  New job in demo-workbench
                </p>
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Chip tone="info">
                  <Spinner /> Running
                </Chip>
              </motion.span>
            </div>
          </motion.div>
        </AnimatePresence>
      </Card>
    </SnippetStage>
  )
}
