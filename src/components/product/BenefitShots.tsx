'use client'

import { cn } from '@/utils/cn'

import { PrOpenIcon } from './consoleIcons'
import {
  AgentAvatar,
  agentFrame,
  Card,
  Check,
  Chip,
  radius,
  type ShotTheme,
  SnippetStage,
  ui,
} from './shotKit'

/*
 * Static product shots for the benefit cards (Secure, Grounded, Governed).
 * Built on the shot kit; see docs/product-shots.md.
 */

/** Edge-to-edge stage that fills the top of a benefit card. */
export function BenefitStage({
  theme,
  children,
}: React.PropsWithChildren<{ theme: ShotTheme }>) {
  return (
    <div aria-hidden="true">
      <SnippetStage
        theme={theme}
        className="h-[230px] min-h-0 rounded-none border-0 border-b px-5 py-6"
      >
        {children}
      </SnippetStage>
    </div>
  )
}

/** Secure: the agent's sandbox nested inside the customer's own cluster. */
export function SandboxShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <div
        className={cn(
          'border border-dashed border-(--s-line-strong) p-2.5 text-[12px]',
          radius.card
        )}
      >
        <span className={cn('px-1', ui.xlight)}>Your VPC</span>
        <div className={cn('mt-2 border p-2.5', radius.card, ui.line, ui.fill)}>
          <span className={cn('px-1', ui.xlight)}>prod-us-east cluster</span>
          <Card className={cn('mt-2 text-[12px]', agentFrame)}>
            <div className="flex flex-col gap-2 px-3 py-2.5">
              <span className="flex items-center gap-2 font-semibold">
                <AgentAvatar size={18} /> Agent sandbox
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className={ui.light}>Model</span>
                <Chip tone="success">Approved</Chip>
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className={ui.light}>Permissions</span>
                <Chip tone="success">Scoped</Chip>
              </span>
            </div>
          </Card>
        </div>
      </div>
    </BenefitStage>
  )
}

const sources = [
  { label: 'Clusters', x: 20, y: 20 },
  { label: 'Cloud', x: 80, y: 20 },
  { label: 'Terraform', x: 20, y: 80 },
  { label: 'GitOps', x: 80, y: 80 },
]

/** Grounded: every context source wired into the agent. */
export function ContextShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <div className="relative h-[170px] text-[12px]">
        <svg
          className="absolute inset-0 size-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          {sources.map((node) => (
            <line
              key={node.label}
              x1={node.x}
              y1={node.y}
              x2="50"
              y2="50"
              stroke="var(--s-line-strong)"
              strokeDasharray="2 2"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
        {sources.map((node) => (
          <div
            key={node.label}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <Card className="px-2.5 py-1.5 text-[12px] whitespace-nowrap">
              {node.label}
            </Card>
          </div>
        ))}
        <Card
          className={cn(
            'absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 px-3 py-2 text-[12px] font-semibold',
            agentFrame
          )}
        >
          <AgentAvatar size={18} /> Agent
        </Card>
      </div>
    </BenefitStage>
  )
}

/** Governed: the change waits as a PR with checks, approval and audit. */
export function GovernedShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <Card className="text-[12px]">
        <div
          className={cn(
            'flex items-center gap-2.5 border-b px-3 py-2.5',
            ui.line
          )}
        >
          <span
            className={cn(
              'flex size-6 shrink-0 items-center justify-center',
              radius.inner,
              ui.fillTwo
            )}
          >
            <PrOpenIcon size={13} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold">Patch openssl</span>
            <span className={cn('block truncate', ui.xlight)}>
              Opened by cve-remediation agent
            </span>
          </span>
          <Chip tone="success">Open</Chip>
        </div>
        <div className="flex flex-col gap-2 px-3 py-2.5">
          <span className="flex items-center gap-2">
            <Check /> Policy checks passed
          </span>
          <span className="flex items-center gap-2">
            <Check /> Approved by you
          </span>
          <span className="flex items-center gap-2">
            <Check /> Recorded in the audit log
          </span>
        </div>
      </Card>
    </BenefitStage>
  )
}
