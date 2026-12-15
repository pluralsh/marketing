'use client'

import { cn } from '@/utils/cn'

import { Reveal } from './AgentFlowPanels'
import { UPGRADE_PHASES, UpgradePrepCard } from './ConsoleSnippets'
import { AiSparkleOutlineIcon, PrOpenIcon } from './consoleIcons'
import {
  actionButton,
  Card,
  Chip,
  ConsoleWindowStage,
  Connector,
  Cursor,
  radius,
  type ShotTheme,
  ui,
} from './shotKit'
import { useLoopPhase } from './useLoopPhase'

/*
 * Contained console-window shots, mostly for slides next to feature copy.
 * Every card sits inside the window's canvas; nothing floats over the frame.
 * See "Console window" in docs/product-shots.md.
 */

type WindowShotProps = { theme?: ShotTheme; slide?: boolean }

function IconTile({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo
      )}
    >
      {children}
    </span>
  )
}

const resourceChanges = [
  { name: 'Memory', from: '2.15Gi', to: '2.57Gi' },
  { name: 'CPU', from: '100m', to: '40m' },
]

const yamlDiff = [
  { kind: 'ctx', text: 'resources:' },
  { kind: 'ctx', text: '  requests:' },
  { kind: 'del', text: '    memory: 2.15Gi' },
  { kind: 'add', text: '    memory: 2.57Gi' },
  { kind: 'del', text: '    cpu: 100m' },
  { kind: 'add', text: '    cpu: 40m' },
] as const

/**
 * Stacks / IaC: a right-sizing recommendation becomes a change to the stack's
 * values and lands as a PR for review.
 */
export function StacksRecommendationShot({
  theme,
  slide,
}: WindowShotProps = {}) {
  const { ref, phase } = useLoopPhase(3, { stepMs: 900, holdMs: 3200 })

  return (
    <ConsoleWindowStage
      stageRef={ref}
      theme={theme}
      slide={slide}
      active="stacks"
      breadcrumbs={['Stacks', 'checkout-api']}
    >
      <Card>
        <div
          className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}
        >
          <IconTile>
            <AiSparkleOutlineIcon size={14} />
          </IconTile>
          <div className="min-w-0 flex-1">
            <p className="m-0 font-semibold">Recommendation</p>
            <p className={cn('m-0 text-[12px]', ui.xlight)}>
              Right-size checkout-api
            </p>
          </div>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 px-4 py-3">
          {resourceChanges.map((change) => (
            <li
              key={change.name}
              className="flex items-center justify-between gap-3"
            >
              <span className={ui.light}>{change.name} change</span>
              <span className="font-console-mono flex items-center gap-1.5 text-[11px]">
                <span className={ui.xlight}>{change.from}</span>
                <span className="text-(--s-faint)">→</span>
                <span className="text-(--s-success)">{change.to}</span>
              </span>
            </li>
          ))}
        </ul>
      </Card>

      <Reveal show={phase >= 1}>
        <Connector />
        <Card>
          <div
            className={cn(
              'font-console-mono border-b px-4 py-2.5 text-[11px]',
              ui.line,
              ui.xlight
            )}
          >
            stacks/checkout-api/values.yaml
          </div>
          <div className="p-3">
            <div
              className={cn(
                'font-console-mono bg-(--s-well) py-1.5 text-[11px] leading-[1.7]',
                radius.inner
              )}
            >
              {yamlDiff.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    'truncate px-3 whitespace-pre',
                    line.kind === 'del' &&
                      'bg-(--s-danger-bg) text-(--s-danger)',
                    line.kind === 'add' &&
                      'bg-(--s-success-bg) text-(--s-success)',
                    line.kind === 'ctx' && ui.light
                  )}
                >
                  {line.kind === 'del'
                    ? '- '
                    : line.kind === 'add'
                      ? '+ '
                      : '  '}
                  {line.text}
                </div>
              ))}
            </div>
          </div>
        </Card>
      </Reveal>

      <Reveal show={phase >= 2}>
        <Connector />
        <Card>
          <div
            className={cn(
              'flex items-start gap-3 border-b px-4 py-3.5',
              ui.line
            )}
          >
            <IconTile>
              <PrOpenIcon size={14} />
            </IconTile>
            <div className="min-w-0 flex-1">
              <p className="m-0 leading-snug font-semibold">
                Updated memory from 2.15Gi → 2.57Gi
              </p>
              <p
                className={cn(
                  'font-console-mono m-0 mt-0.5 text-[11px]',
                  ui.xlight
                )}
              >
                pluralsh/console/pull/1913
              </p>
            </div>
            <Chip tone="success">Open</Chip>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className={cn('text-[12px]', ui.xlight)}>
              Nothing merges without you
            </span>
            <span
              className={cn(
                'inline-flex min-h-8 items-center px-3 text-[12px] font-semibold',
                radius.inner,
                actionButton
              )}
            >
              View PR
            </span>
          </div>
        </Card>
      </Reveal>

      <Cursor
        at={
          phase >= 3
            ? { left: 'calc(100% - 28px)', top: 'calc(100% - 26px)' }
            : { left: '62%', top: '24%' }
        }
      />
    </ConsoleWindowStage>
  )
}

/** Upgrade Assistant inside the cluster's upgrades view. */
export function UpgradeWindowShot({ theme, slide }: WindowShotProps = {}) {
  const { ref, phase } = useLoopPhase(UPGRADE_PHASES + 1)
  const ready = phase > UPGRADE_PHASES

  return (
    <ConsoleWindowStage
      stageRef={ref}
      theme={theme}
      slide={slide}
      active="deployments"
      breadcrumbs={['Clusters', 'prod-us-east', 'Upgrades']}
    >
      <UpgradePrepCard phase={phase} />
      <Cursor
        at={
          ready
            ? { left: 'calc(100% - 30px)', top: 'calc(100% - 28px)' }
            : { left: '58%', top: '34%' }
        }
      />
    </ConsoleWindowStage>
  )
}
