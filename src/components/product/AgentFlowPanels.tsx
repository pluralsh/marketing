'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { PrOpenIcon, WorkbenchIcon } from './consoleIcons'
import { GitHubLogo, LokiLogo, PrometheusLogo } from './integrationLogos'
import {
  Card,
  Check,
  Chip,
  actionButton,
  doneButton,
  radius,
  type ShotTheme,
  shotThemes,
  SnippetStage,
  Spinner,
  ui,
} from './shotKit'
import { useLoopPhase } from './useLoopPhase'

/*
 * Small looping product shots for "How it works": configure a workbench,
 * watch it investigate a real alert from the Workbenches demo, approve the PR.
 * Built on the shot kit (docs/product-shots.md). Each loops only while on
 * screen; reduced motion shows the finished state.
 */

export function Reveal({
  show,
  className,
  children,
}: React.PropsWithChildren<{ show: boolean; className?: string }>) {
  return (
    <motion.div
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/**
 * Fixed-height stage so the three panels line up in the timeline. With
 * `bare`, only the card renders (themed, no stage): for layouts that float
 * the cards on their own background.
 */
function PanelStage({
  stageRef,
  theme = 'light',
  bare,
  children,
}: React.PropsWithChildren<{
  stageRef: React.Ref<HTMLDivElement>
  theme?: ShotTheme
  bare?: boolean
}>) {
  if (bare)
    return (
      <div
        ref={stageRef}
        aria-hidden="true"
        data-theme={theme}
        style={shotThemes[theme] as React.CSSProperties}
        className="font-console text-(--s-text)"
      >
        {children}
      </div>
    )
  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={stageRef}
        theme={theme}
        className="h-auto min-h-[300px] items-start px-5 py-6"
      >
        {children}
      </SnippetStage>
    </div>
  )
}

/** Props every step panel takes. */
type PanelProps = { theme?: ShotTheme; bare?: boolean }

function CardHeader({
  icon,
  title,
  className,
}: {
  icon: React.ReactNode
  title: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 border-b px-4 py-3',
        ui.line,
        className
      )}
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
      <span className="truncate font-semibold">{title}</span>
    </div>
  )
}

// Tools show as logos so the row stays one line on narrow panels.
const tools = [
  { name: 'Prometheus', Logo: PrometheusLogo },
  { name: 'Loki', Logo: LokiLogo },
  { name: 'GitHub', Logo: GitHubLogo },
]

const configRows: [string, string[]][] = [
  ['Tools', []],
  ['Runbook', ['flow-5xx-triage.md']],
  ['Access', ['demo-prod', 'read-only']],
  ['Model', ['Approved LLM']],
]

/** Step 1: a workbench fills in its tools, runbook, access and model. */
export function ConfigurePanel({ theme, bare }: PanelProps = {}) {
  const { ref, phase } = useLoopPhase(configRows.length + 1)
  const saved = phase > configRows.length

  return (
    <PanelStage
      stageRef={ref}
      theme={theme}
      bare={bare}
    >
      <Card>
        <CardHeader
          icon={<WorkbenchIcon size={13} />}
          title="incident-responder"
        />
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          {configRows.map(([key, values], i) => (
            <Reveal
              key={key}
              show={phase > i}
              className="flex items-center gap-3"
            >
              <span className={cn('w-16 shrink-0 text-[12px]', ui.xlight)}>
                {key}
              </span>
              <span className="flex min-w-0 flex-wrap gap-1">
                {key === 'Tools'
                  ? tools.map(({ name, Logo }) => (
                      <Chip
                        key={name}
                        className="px-1.5 py-1"
                      >
                        <Logo size={12} />
                        <span className="sr-only">{name}</span>
                      </Chip>
                    ))
                  : values.map((value) => <Chip key={value}>{value}</Chip>)}
              </span>
            </Reveal>
          ))}
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3',
            ui.line
          )}
        >
          <span className={cn('text-[12px]', ui.xlight)}>
            {saved ? 'Listening for alerts' : 'Setting up'}
          </span>
          {saved ? (
            <Chip tone="success">Saved</Chip>
          ) : (
            <Chip tone="info">
              <Spinner /> Saving
            </Chip>
          )}
        </div>
      </Card>
    </PanelStage>
  )
}

const subagents = ['Logs', 'Metrics', 'Traces', 'Cluster state']

/**
 * Card footer that says where the job is and what happens next, on one line:
 * current status on the left, the next step (with a spinner while it runs,
 * an arrow once it's ready for you) on the right.
 */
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
        'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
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
          key={next}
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

/** Step 2: an alert arrives and subagents investigate in turn. */
export function InvestigatePanel({ theme, bare }: PanelProps = {}) {
  const { ref, phase } = useLoopPhase(subagents.length + 3)
  const found = phase > subagents.length + 1
  const opened = phase > subagents.length + 2

  return (
    <PanelStage
      stageRef={ref}
      theme={theme}
      bare={bare}
    >
      <Card>
        <div
          className={cn(
            'flex items-center gap-2.5 border-b px-4 py-3',
            ui.line
          )}
        >
          <Chip tone="danger">Firing</Chip>
          <span className="shrink-0 font-semibold">Flow 500s</span>
          <span className={cn('truncate text-[12px]', ui.xlight)}>
            demo-prod
          </span>
        </div>
        <div className="flex flex-col gap-2 px-4 py-3.5">
          {subagents.map((name, i) => {
            const started = phase > i
            const done = phase > i + 1
            return (
              <Reveal
                key={name}
                show={started}
                className="flex items-center gap-2.5"
              >
                {done ? <Check /> : <Spinner />}
                <span>{name}</span>
              </Reveal>
            )
          })}
        </div>
        <StatusRow
          icon={
            opened ? <PrOpenIcon size={13} /> : found ? <Check /> : <Spinner />
          }
          status={
            opened
              ? 'PR #232 opened'
              : found
                ? 'Root cause found'
                : 'Investigating'
          }
          strong={found}
          next={opened ? 'Review' : found ? 'Opening PR' : undefined}
          pending={found && !opened}
        />
      </Card>
    </PanelStage>
  )
}

/** Step 3: the draft PR gathers its checks, then a human approves it. */
export function ApprovePanel({ theme, bare }: PanelProps = {}) {
  const { ref, phase } = useLoopPhase(4)
  const approved = phase >= 3

  return (
    <PanelStage
      stageRef={ref}
      theme={theme}
      bare={bare}
    >
      <Card>
        <CardHeader
          icon={<PrOpenIcon size={13} />}
          title="Fix 5xx in flow-test-stateless"
        />
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <div className="font-console-mono flex gap-1.5 text-[11px]">
            <Chip tone="success">+14</Chip>
            <Chip tone="danger">−3</Chip>
          </div>
          <Reveal
            show={phase >= 1}
            className="flex items-center gap-2"
          >
            <Check /> Explains what changed and why
          </Reveal>
          <Reveal
            show={phase >= 2}
            className="flex items-center gap-2"
          >
            <Check /> Policy checks passed
          </Reveal>
        </div>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3',
            ui.line
          )}
        >
          <span className="flex min-w-0 items-center gap-2 text-[12px]">
            {phase >= 4 ? <Check /> : approved ? <Spinner /> : null}
            <span
              className={cn(
                'truncate',
                phase >= 4 ? 'font-semibold' : ui.xlight
              )}
            >
              {phase >= 4
                ? 'Merged and logged'
                : approved
                  ? 'Merging'
                  : 'Ready for review'}
            </span>
          </span>
          <motion.span
            initial={false}
            animate={{ scale: phase === 3 ? [1, 0.94, 1] : 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'inline-flex min-h-8 shrink-0 items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
              radius.inner,
              approved ? doneButton : actionButton
            )}
          >
            {approved && <Check />}
            {approved ? 'Approved' : 'Approve'}
          </motion.span>
        </div>
      </Card>
    </PanelStage>
  )
}
