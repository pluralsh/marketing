'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { CatalogIcon, KubernetesAltIcon, PrOpenIcon } from './consoleIcons'
import {
  actionButton,
  Card,
  Check,
  Chip,
  Connector,
  doneButton,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from './shotKit'
import { useLoopPhase } from './useLoopPhase'

/*
 * Hero shots for the draft solution pages (fleet management, developers).
 * Same kit and rules as ConsoleSnippets; see docs/product-shots.md.
 * Demo data here is illustrative: flag it in review.
 */

const statusColumn = 'w-[96px] justify-center'

const fleet = [
  { name: 'prod-us-east', kind: 'EKS', version: '1.33' },
  { name: 'prod-eu-west', kind: 'GKE', version: '1.33' },
  { name: 'edge-store-142', kind: 'k3s', version: '1.32', drifts: true },
  { name: 'prod-ap-south', kind: 'AKS', version: '1.32' },
  { name: 'staging', kind: 'EKS', version: '1.33' },
]

/**
 * Fleet: every cluster in one list. One edge cluster drifts, Plural opens a
 * PR, and it comes back in sync.
 */
export function FleetOverviewSnippet({ theme }: { theme?: ShotTheme } = {}) {
  // 0 scanning, 1 drift found, 2 PR opened, 3 in sync
  const { ref, phase } = useLoopPhase(3)
  const synced = phase >= 3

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
          <span
            className={cn(
              'flex size-6 items-center justify-center',
              radius.inner,
              ui.fillTwo
            )}
          >
            <KubernetesAltIcon size={13} />
          </span>
          <span className="font-semibold">Fleet</span>
          <span className={cn('ml-auto text-[12px]', ui.xlight)}>
            {fleet.length} clusters
          </span>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {fleet.map((cluster) => (
            <li
              key={cluster.name}
              className="flex items-center gap-3"
            >
              <span className="min-w-0 flex-1 truncate">{cluster.name}</span>
              <span
                className={cn('font-console-mono w-9 text-[11px]', ui.xlight)}
              >
                {cluster.kind}
              </span>
              <span
                className={cn('font-console-mono w-9 text-[11px]', ui.xlight)}
              >
                {cluster.version}
              </span>
              <ClusterStatus
                drifts={!!cluster.drifts}
                phase={phase}
              />
            </li>
          ))}
        </ul>
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
            ui.line
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {synced ? <Check /> : <Spinner />}
            <span
              className={cn('truncate', synced ? 'font-semibold' : ui.xlight)}
            >
              {synced
                ? 'Fleet in sync'
                : phase >= 1
                  ? 'Fixing drift on edge-store-142'
                  : 'Checking clusters'}
            </span>
          </span>
          {phase >= 2 && (
            <span className="flex shrink-0 items-center gap-1.5 font-semibold whitespace-nowrap text-(--s-action)">
              <PrOpenIcon size={12} /> PR #233
            </span>
          )}
        </div>
      </Card>
    </SnippetStage>
  )
}

function ClusterStatus({ drifts, phase }: { drifts: boolean; phase: number }) {
  if (!drifts || phase >= 3)
    return phase >= 1 || !drifts ? (
      <Chip
        tone="success"
        className={statusColumn}
      >
        In sync
      </Chip>
    ) : null
  if (phase === 0)
    return (
      <Chip className={statusColumn}>
        <Spinner /> Checking
      </Chip>
    )
  return (
    <Chip
      tone={phase >= 2 ? 'info' : 'warning'}
      className={statusColumn}
    >
      {phase >= 2 ? 'PR opened' : 'Drift found'}
    </Chip>
  )
}

const requestFields = [
  ['Environment', 'staging'],
  ['Size', 'small'],
  ['Team', 'payments'],
]

/**
 * Developers: pick a golden path from the catalog, Plural turns the request
 * into a governed PR, and the database is ready.
 */
export function SelfServeSnippet({ theme }: { theme?: ShotTheme } = {}) {
  // 0 form, 1 requested, 2 PR checks pass, 3 ready
  const { ref, phase } = useLoopPhase(3)
  const requested = phase >= 1

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div className="flex flex-col">
        <Card>
          <div
            className={cn(
              'flex items-center gap-2.5 border-b px-4 py-3',
              ui.line
            )}
          >
            <span
              className={cn(
                'flex size-6 items-center justify-center',
                radius.inner,
                ui.fillTwo
              )}
            >
              <CatalogIcon size={13} />
            </span>
            <span className="font-semibold">Postgres database</span>
            <span className={cn('ml-auto text-[12px]', ui.xlight)}>
              Service catalog
            </span>
          </div>
          <div className="flex flex-col gap-2 px-4 py-3.5">
            {requestFields.map(([key, value]) => (
              <div
                key={key}
                className="flex items-center gap-3"
              >
                <span className={cn('w-24 shrink-0 text-[12px]', ui.xlight)}>
                  {key}
                </span>
                <Chip>{value}</Chip>
              </div>
            ))}
          </div>
          <div
            className={cn(
              'flex items-center justify-end border-t px-4 py-3',
              ui.line
            )}
          >
            <motion.span
              initial={false}
              animate={{ scale: phase === 1 ? [1, 0.94, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'inline-flex min-h-8 shrink-0 items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap',
                radius.inner,
                requested ? doneButton : actionButton
              )}
            >
              {requested && <Check />}
              {requested ? 'Requested' : 'Request'}
            </motion.span>
          </div>
        </Card>
        <motion.div
          initial={false}
          animate={{ opacity: requested ? 1 : 0, y: requested ? 0 : 8 }}
          transition={{ duration: 0.35 }}
        >
          <Connector />
          <Card>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <PrOpenIcon size={13} />
              <span className="min-w-0 flex-1 truncate font-semibold">
                Add payments-db to staging
              </span>
              <Chip
                tone={phase >= 3 ? 'success' : 'info'}
                className="w-[88px] justify-center"
              >
                {phase >= 3 ? 'Ready' : phase >= 2 ? 'Merging' : 'Checks'}
              </Chip>
            </div>
            <div
              className={cn(
                'flex items-center gap-2 border-t px-4 py-3 text-[12px]',
                ui.line
              )}
            >
              {phase >= 2 ? <Check /> : <Spinner />}
              <span className={phase >= 2 ? ui.light : ui.xlight}>
                {phase >= 3
                  ? 'payments-db is running in staging'
                  : phase >= 2
                    ? 'Policy checks passed'
                    : 'Running policy checks'}
              </span>
            </div>
          </Card>
        </motion.div>
      </div>
    </SnippetStage>
  )
}
