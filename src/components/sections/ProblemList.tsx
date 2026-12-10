'use client'

import { motion, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import {
  Chip,
  radius,
  shotThemes,
  Spinner,
  ui,
} from '@/components/product/shotKit'
import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utils/cn'

/*
 * "The problem": each row plays out how a typical agent fails, as a short
 * console-style trace under the sentence. The ✕ turns red when its failure
 * lands. Plays once on scroll; reduced motion shows the end state.
 */

const STEP_MS = 750

function useOncePhase(lastPhase: number) {
  const ref = useRef<HTMLUListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (reduced || !inView || phase >= lastPhase) return
    const timer = setTimeout(() => setPhase(phase + 1), STEP_MS)
    return () => clearTimeout(timer)
  }, [inView, lastPhase, phase, reduced])

  return { ref, phase: reduced ? lastPhase : phase }
}

function Show({
  when,
  className,
  children,
}: React.PropsWithChildren<{ when: boolean; className?: string }>) {
  return (
    <motion.span
      initial={false}
      animate={{ opacity: when ? 1 : 0, x: when ? 0 : -6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn('inline-flex items-center gap-1.5', className)}
    >
      {children}
    </motion.span>
  )
}

const mono = 'font-console-mono text-[12px]'

/*
 * Each failure is a small framed console panel: the command the agent ran on
 * top, what happened underneath. The frame anchors the chips so they don't
 * float under the sentence.
 */
function TracePanel({
  command,
  show,
  children,
}: React.PropsWithChildren<{ command: string; show: boolean }>) {
  return (
    <span
      className={cn(
        'flex flex-col overflow-hidden border bg-(--s-card) shadow-(--s-glow)',
        radius.card,
        ui.line
      )}
    >
      <span
        className={cn(
          'flex items-center gap-2 border-b bg-(--s-fill) px-3 py-2',
          ui.line
        )}
      >
        <span className={cn(mono, 'text-(--s-faint)')}>›</span>
        <Show
          when={show}
          className="min-w-0"
        >
          <span className={cn(mono, 'truncate text-(--s-text)')}>
            {command}
          </span>
        </Show>
      </span>
      <span className="flex min-h-11 flex-wrap items-center gap-2 px-3 py-2.5">
        {children}
      </span>
    </span>
  )
}

function AccessTrace({ phase }: { phase: number }) {
  return (
    <TracePanel
      command="request cluster-admin on prod"
      show={phase >= 1}
    >
      <Show when={phase >= 1}>
        {phase >= 2 ? (
          <>
            <Chip tone="danger">Denied</Chip>
            <span className="text-[12px] text-(--s-muted)">
              by security review
            </span>
          </>
        ) : (
          <Chip>
            <Spinner /> Security review
          </Chip>
        )}
      </Show>
    </TracePanel>
  )
}

const sources = ['Logs', 'Metrics', 'Terraform', 'GitOps']

function ContextTrace({ phase }: { phase: number }) {
  return (
    <TracePanel
      command="gather context for flow 500s"
      show={phase >= 3}
    >
      {sources.map((source, i) => {
        const seen = i === 0
        const resolved = seen ? phase >= 4 : phase >= 5
        return (
          <Show
            key={source}
            when={phase >= 3}
          >
            <Chip
              tone={resolved && seen ? 'success' : 'neutral'}
              className={cn(
                resolved && !seen && 'border-dashed line-through opacity-50'
              )}
            >
              {source}
            </Chip>
          </Show>
        )
      })}
      <Show when={phase >= 5}>
        <span className="text-[12px] font-semibold text-(--s-danger)">
          Sees 1 of 4
        </span>
      </Show>
    </TracePanel>
  )
}

function ChangeTrace({ phase }: { phase: number }) {
  return (
    <TracePanel
      command="kubectl apply -f fix.yaml"
      show={phase >= 6}
    >
      <Show when={phase >= 7}>
        <Chip tone="warning">No review</Chip>
        <Chip tone="warning">No audit log</Chip>
      </Show>
    </TracePanel>
  )
}

type Problem = {
  title: string
  Trace: React.ComponentType<{ phase: number }>
  /** Phase at which the failure lands and the ✕ turns red. */
  failsAt: number
}

type Outcome = { label: string; tone?: 'danger' | 'warning' | 'neutral' }

/** Plain, serializable problem row, so server pages can pass it in. */
export type ProblemSpec = {
  title: string
  command: string
  outcomes: Outcome[]
}

/**
 * Builds problem rows from plain specs: each row shows its command, then its
 * outcome chips, one row after another. Use this for new pages; bespoke
 * traces (like the agents page's) can still be written by hand.
 */
function simpleProblems(specs: ProblemSpec[]): Problem[] {
  return specs.map(({ title, command, outcomes }, i) => {
    const start = 1 + i * 2
    function SimpleTrace({ phase }: { phase: number }) {
      return (
        <TracePanel
          command={command}
          show={phase >= start}
        >
          {/* One wrapper per chip so the row can wrap on narrow screens. */}
          {outcomes.map((o) => (
            <Show
              key={o.label}
              when={phase >= start + 1}
            >
              <Chip tone={o.tone ?? 'danger'}>{o.label}</Chip>
            </Show>
          ))}
        </TracePanel>
      )
    }
    return { title, Trace: SimpleTrace, failsAt: start + 1 }
  })
}

const agentProblems: Problem[] = [
  {
    title: 'They need access your security team won’t approve.',
    Trace: AccessTrace,
    failsAt: 2,
  },
  {
    title:
      'They see only pieces of your infrastructure, so they can’t fix issues end to end.',
    Trace: ContextTrace,
    failsAt: 5,
  },
  {
    title: 'They make changes no one reviews or can trace.',
    Trace: ChangeTrace,
    failsAt: 7,
  },
]

export function ProblemList({ specs }: { specs?: ProblemSpec[] } = {}) {
  const items = specs ? simpleProblems(specs) : agentProblems
  const { ref, phase } = useOncePhase(
    Math.max(...items.map((item) => item.failsAt))
  )

  return (
    <ul
      ref={ref}
      style={shotThemes.light as React.CSSProperties}
      className="m-0 flex list-none flex-col p-0"
    >
      {items.map(({ title, Trace, failsAt }) => {
        const failed = phase >= failsAt
        return (
          <li
            key={title}
            className="border-line flex items-start gap-4 border-b py-6 first:pt-0 last:border-b-0 last:pb-0"
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={{ scale: failed ? [1, 1.15, 1] : 1 }}
              transition={{ duration: 0.3 }}
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                failed
                  ? 'border-danger/40 bg-danger/10 text-danger'
                  : 'border-line-strong text-muted'
              )}
            >
              <Icon
                path="M7 7l10 10 M17 7L7 17"
                size={14}
              />
            </motion.span>
            <span className="flex min-w-0 flex-1 flex-col gap-3">
              <span className="text-ink text-xl leading-snug">{title}</span>
              {/* Decorative replay of the failure; the sentence carries the meaning. */}
              <span
                aria-hidden="true"
                className="font-console block"
              >
                <Trace phase={phase} />
              </span>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
