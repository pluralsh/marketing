'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { PrOpenIcon, WorkbenchIcon } from './consoleIcons'
import {
  Card,
  Check,
  Chip,
  actionButton,
  doneButton,
  radius,
  type ShotTheme,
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

/** Fixed-height stage so the three panels line up in the timeline. */
function PanelStage({
  stageRef,
  theme = 'light',
  children,
}: React.PropsWithChildren<{
  stageRef: React.Ref<HTMLDivElement>
  theme?: ShotTheme
}>) {
  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={stageRef}
        theme={theme}
        className="h-[300px] min-h-0 items-start px-5 py-6"
      >
        {children}
      </SnippetStage>
    </div>
  )
}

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

const configRows: [string, string[]][] = [
  ['Tools', ['Prometheus', 'Loki', 'GitHub']],
  ['Runbook', ['flow-5xx-triage.md']],
  ['Access', ['demo-prod', 'read-only']],
  ['Model', ['Your approved LLM']],
]

/** Step 1: a workbench fills in its tools, runbook, access and model. */
export function ConfigurePanel({ theme }: { theme?: ShotTheme } = {}) {
  const { ref, phase } = useLoopPhase(configRows.length + 1)
  const saved = phase > configRows.length

  return (
    <PanelStage
      stageRef={ref}
      theme={theme}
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
                {values.map((value) => (
                  <Chip key={value}>{value}</Chip>
                ))}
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

/** Step 2: an alert arrives and subagents investigate in turn. */
export function InvestigatePanel({ theme }: { theme?: ShotTheme } = {}) {
  const { ref, phase } = useLoopPhase(subagents.length + 2)
  const found = phase > subagents.length + 1

  return (
    <PanelStage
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
          <Chip tone="danger">Firing</Chip>
          <span className="truncate font-semibold">Flow 500s</span>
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
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3',
            ui.line
          )}
        >
          <span className={found ? 'font-semibold' : ui.xlight}>
            {found ? 'Root cause found' : 'Investigating'}
          </span>
          {found && <Chip tone="info">Opening PR</Chip>}
        </div>
      </Card>
    </PanelStage>
  )
}

/** Step 3: the draft PR gathers its checks, then a human approves it. */
export function ApprovePanel({ theme }: { theme?: ShotTheme } = {}) {
  const { ref, phase } = useLoopPhase(4)
  const approved = phase >= 3

  return (
    <PanelStage
      stageRef={ref}
      theme={theme}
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
          <span className={cn('text-[12px]', ui.xlight)}>
            {phase >= 4 ? 'Recorded in the audit log' : 'Awaiting your review'}
          </span>
          <motion.span
            initial={false}
            animate={{ scale: phase === 3 ? [1, 0.94, 1] : 1 }}
            transition={{ duration: 0.25 }}
            className={cn(
              'inline-flex min-h-8 items-center px-3 text-[12px] font-semibold transition-colors',
              radius.inner,
              approved ? doneButton : actionButton
            )}
          >
            {approved ? '✓ Approved' : 'Approve'}
          </motion.span>
        </div>
      </Card>
    </PanelStage>
  )
}
