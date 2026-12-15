'use client'

import {
  logsResourceYaml,
  telemetryStores,
} from '@/content/products/observability'
import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { CliIcon, FolderIcon, PrOpenIcon, StackIcon } from '../consoleIcons'
import { LokiLogo, PrometheusLogo } from '../integrationLogos'
import {
  AgentAvatar,
  agentFrame,
  Card,
  Check,
  Chip,
  Connector,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the Observability page (Plural Telemetry). Built on the
 * shot kit; see docs/product-shots.md. Store names, latencies, the operator
 * command and the Logs resource come from src/content/products/observability.
 * The agent shot uses the Workbenches demo (Flow 500s on demo-prod).
 */

type ShotProps = { theme?: ShotTheme }

const ms = (n: number) => `${n.toLocaleString('en-US')} ms`

function CardHeader({
  icon,
  title,
  detail,
  aside,
}: {
  icon: React.ReactNode
  title: string
  detail?: string
  aside?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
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
      <span className="shrink-0 font-semibold">{title}</span>
      {detail && (
        <span className={cn('min-w-0 truncate text-[12px]', ui.xlight)}>
          {detail}
        </span>
      )}
      {aside && <span className="ml-auto flex shrink-0">{aside}</span>}
    </div>
  )
}

/**
 * Card footer: current status on the left, the next step on the right
 * (muted with a spinner while it runs, action-colored with an arrow once
 * it's ready). Same pattern as StatusRow in AgentFlowPanels.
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
  next?: React.ReactNode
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

/**
 * Hero: the three drop-in stores, each answering its familiar query
 * language, with p90 latency resolving faster than the peer it replaces.
 */
export function TelemetryStoresShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(telemetryStores.length + 1)
  const done = phase > telemetryStores.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card className="@container">
          <CardHeader
            icon={<StackIcon size={13} />}
            title="Plural Telemetry"
            detail="prod-use1"
            aside={<Chip tone="success">3 stores healthy</Chip>}
          />
          <div
            className={cn(
              'flex items-center justify-between gap-3 px-4 pt-3 text-[11px]',
              ui.xlight
            )}
          >
            <span>Store</span>
            <span className="whitespace-nowrap">p90 query latency</span>
          </div>
          <ul className="m-0 flex list-none flex-col gap-3 px-4 pt-2.5 pb-3.5">
            {telemetryStores.map((store, i) => {
              const answered = phase > i
              return (
                <li
                  key={store.signal}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">{store.name}</span>
                    <span className={cn('truncate text-[12px]', ui.xlight)}>
                      Replaces {store.peer}
                    </span>
                  </span>
                  <Chip className="font-console-mono hidden w-[64px] justify-center font-normal @[340px]:inline-flex">
                    {store.query}
                  </Chip>
                  <span className="font-console-mono flex w-[92px] shrink-0 items-center justify-end gap-1.5 text-[11px] whitespace-nowrap">
                    <span className={cn('line-through', ui.xlight)}>
                      {store.p90.peer}
                    </span>
                    {answered ? (
                      <span className="font-semibold text-(--s-success)">
                        {ms(store.p90.ours)}
                      </span>
                    ) : (
                      <span className={cn('flex items-center', ui.xlight)}>
                        <Spinner />
                      </span>
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
          <StatusRow
            icon={done ? <Check /> : <Spinner />}
            status={done ? 'Stored in s3://acme-telemetry' : 'Running queries'}
            strong={done}
            next={done ? 'Open in Grafana' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

// The Logs resource from the page content, without comments or the lines a
// reader doesn't need to get the idea.
const yamlLines = logsResourceYaml
  .split('\n')
  .map((line) => line.replace(/\s+#.*$/, ''))
  .filter((line) => !/^\s+(namespace|region):/.test(line))

function YamlLine({ line }: { line: string }) {
  const match = /^(\s*)([^:]+):(.*)$/.exec(line)
  if (!match) return <div className="px-3 whitespace-pre">{line}</div>
  const [, indent, key, value] = match
  return (
    <div className="px-3 whitespace-pre">
      {indent}
      <span className={ui.xlight}>{key}:</span>
      <span className="text-(--s-info)">{value}</span>
    </div>
  )
}

/**
 * Deploy: install the operator with one Helm chart, declare Logs as a
 * custom resource, and the operator brings it up against your bucket.
 */
export function OperatorDeployShot({ theme = 'light' }: ShotProps) {
  // 0 installing, 1 operator ready + reconciling, 2 logs running
  const { ref, phase } = useLoopPhase(2, { stepMs: 1100 })
  const installed = phase >= 1
  const running = phase >= 2

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
        className="items-start"
      >
        <Card>
          <div
            className={cn(
              'font-console-mono flex items-center gap-2 border-b px-4 py-2.5 text-[11px]',
              ui.line,
              ui.fill
            )}
          >
            <span className={cn('shrink-0', ui.xlight)}>$</span>
            <span className="truncate">
              helm upgrade --install telemetry-operator
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="flex min-w-0 items-center gap-2">
              {installed ? <Check /> : <Spinner />}
              <span className="truncate">
                {installed ? 'Operator installed' : 'Installing operator'}
              </span>
            </span>
            <Chip className="font-console-mono font-normal">telemetry</Chip>
          </div>
        </Card>
        <Connector />
        <Card>
          <CardHeader
            icon={<FolderIcon size={13} />}
            title="logs.yaml"
            aside={<Chip>Logs</Chip>}
          />
          <div className="px-4 py-3">
            <div
              className={cn(
                'font-console-mono overflow-x-auto py-1.5 text-[11px] leading-[1.7]',
                radius.inner,
                'bg-(--s-well)'
              )}
            >
              {yamlLines.map((line, i) => (
                <YamlLine
                  key={i}
                  line={line}
                />
              ))}
            </div>
          </div>
          <div
            className={cn(
              'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
              ui.line
            )}
          >
            <span
              className={cn('truncate', running ? 'font-semibold' : ui.xlight)}
            >
              {running
                ? '3 writers, readers autoscaling'
                : installed
                  ? 'Starting writers'
                  : 'Waiting for operator'}
            </span>
            {running ? (
              <Chip tone="success">Ready</Chip>
            ) : (
              <Chip tone="info">
                <Spinner /> Reconciling
              </Chip>
            )}
          </div>
        </Card>
      </SnippetStage>
    </div>
  )
}

const signals = [
  {
    name: 'Logs',
    Logo: LokiLogo,
    finding: 'Exception on 1 in 3 /ping calls',
  },
  {
    name: 'Metrics',
    Logo: PrometheusLogo,
    finding: '0.32 req/s of 5xx, sustained',
  },
]

/**
 * Agent-ready: a workbench queries the raw telemetry over plain HTTP with a
 * token scoped to one namespace, then acts on what it finds.
 */
export function AgentQueryShot({ theme = 'dark' }: ShotProps) {
  // 0 querying, 1-2 results land, 3 root cause, 4 PR opened
  const { ref, phase } = useLoopPhase(signals.length + 2)
  const found = phase > signals.length
  const opened = phase > signals.length + 1

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card className={agentFrame}>
          <CardHeader
            icon={<AgentAvatar size={20} />}
            title="demo-workbench"
            detail="Investigating Flow 500s"
          />
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <div
              className={cn('overflow-hidden border', radius.inner, ui.line)}
            >
              <div
                className={cn(
                  'flex items-center gap-2 border-b px-3 py-2 text-[12px]',
                  ui.line,
                  ui.fill
                )}
              >
                <CliIcon
                  size={12}
                  className="shrink-0"
                />
                <span className="truncate">Query over HTTP</span>
                <Chip
                  tone="info"
                  className="ml-auto"
                >
                  Scoped to demo-prod
                </Chip>
              </div>
              <div
                className={cn(
                  'font-console-mono overflow-x-auto py-2 text-[11px] leading-[1.7]',
                  'bg-(--s-well)'
                )}
              >
                <div className="px-3 whitespace-pre">
                  <span className="text-(--s-action)">GET</span>{' '}
                  /read/ns/demo-prod/loki/api/v1/query_range
                </div>
                <div className={cn('px-3 whitespace-pre', ui.light)}>
                  {'  ?query={app="flow-test-stateless"} |= "error"'}
                </div>
              </div>
            </div>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {signals.map(({ name, Logo, finding }, i) => {
                const answered = phase > i
                return (
                  <li
                    key={name}
                    className="flex items-center gap-2.5"
                  >
                    {answered ? <Check /> : <Spinner />}
                    <Logo
                      size={13}
                      className="shrink-0"
                    />
                    <span className="shrink-0">{name}</span>
                    <Reveal
                      show={answered}
                      className={cn(
                        'min-w-0 flex-1 truncate text-right text-[12px]',
                        ui.xlight
                      )}
                    >
                      {finding}
                    </Reveal>
                  </li>
                )
              })}
            </ul>
          </div>
          <StatusRow
            icon={
              opened ? (
                <PrOpenIcon size={13} />
              ) : found ? (
                <Check />
              ) : (
                <Spinner />
              )
            }
            status={
              opened
                ? 'PR #232 opened'
                : found
                  ? 'Root cause found'
                  : 'Querying telemetry'
            }
            strong={found}
            next={opened ? 'Review' : found ? 'Opening PR' : undefined}
            pending={found && !opened}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}
