'use client'

import {
  flowPipeline,
  flowPreviews,
  flowPrs,
  flowServices,
  previewTemplateYaml,
} from '@/content/products/flows'
import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { FlowIcon, FolderIcon, PrOpenIcon } from '../consoleIcons'
import {
  AgentAvatar,
  Card,
  Check,
  Chip,
  Connector,
  radius,
  type ShotTheme,
  shotThemes,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the Flows page, built on the shot kit
 * (docs/product-shots.md). Data comes from the page's own payments Flow
 * (src/content/products/flows.ts), which is illustrative, not the
 * Workbenches demo.
 */

type ShotProps = { theme?: ShotTheme }

/** Fixed width for status chips stacked in a column. */
const statusColumn = 'w-[84px] justify-center'

function IconTile({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo
      )}
    >
      {children}
    </span>
  )
}

function CardHeader({
  icon,
  title,
  meta,
  aside,
}: {
  icon: React.ReactNode
  title: string
  meta?: string
  aside?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {meta && (
          <span className={cn('block truncate text-[12px]', ui.xlight)}>
            {meta}
          </span>
        )}
      </span>
      {aside}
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

/** Small section label inside a card. */
function Label({ children }: React.PropsWithChildren) {
  return (
    <span className={cn('text-[12px] font-semibold', ui.xlight)}>
      {children}
    </span>
  )
}

/**
 * Framed code well for YAML: keys in the light text color, comments faint.
 * Highlighted lines get the action tint. Scrolls sideways on narrow screens
 * instead of wrapping.
 */
function YamlWell({
  source,
  highlight,
}: {
  source: string
  highlight?: (line: string) => boolean
}) {
  return (
    <div
      className={cn(
        'font-console-mono overflow-x-auto border bg-(--s-well) py-2.5 text-[11px] leading-[1.7]',
        radius.inner,
        ui.line
      )}
    >
      {source.split('\n').map((line, i) => {
        const hashAt = line.indexOf(' #')
        const code = hashAt >= 0 ? line.slice(0, hashAt) : line
        const comment = hashAt >= 0 ? line.slice(hashAt) : ''
        const colonAt = code.indexOf(':')
        const key = colonAt >= 0 ? code.slice(0, colonAt + 1) : code
        const value = colonAt >= 0 ? code.slice(colonAt + 1) : ''
        return (
          <div
            key={i}
            className={cn(
              'w-max min-w-full px-3 whitespace-pre',
              highlight?.(line) && 'bg-(--s-action-bg)'
            )}
          >
            <span className={ui.xlight}>{key}</span>
            <span className="text-(--s-text)">{value}</span>
            <span className="text-(--s-faint)">{comment}</span>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Hero: the payments Flow in one card. Its services with their health, and
 * PR #912 moving through the pipeline from dev to prod.
 */
export function FlowOverviewShot({ theme = 'dark' }: ShotProps) {
  // 0 dev running, 1 staging running, 2 prod running, 3 in prod
  const { ref, phase } = useLoopPhase(flowPipeline.length, { stepMs: 1100 })
  const shipped = phase >= flowPipeline.length
  const rollingOut = flowPipeline[Math.min(phase, flowPipeline.length - 1)]

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <FlowIcon size={14} />
              </IconTile>
            }
            title="payments"
            aside={
              <span className={cn('shrink-0 text-[12px]', ui.xlight)}>
                {flowServices.length} services
              </span>
            }
          />
          <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
            {flowServices.map((service) => (
              <li
                key={service.name}
                className="flex items-center gap-3"
              >
                <span className="min-w-0 flex-1 truncate">{service.name}</span>
                <span
                  className={cn(
                    'font-console-mono hidden text-[11px] min-[400px]:inline',
                    ui.xlight
                  )}
                >
                  {service.cluster}
                </span>
                <Chip
                  tone={service.status === 'healthy' ? 'success' : 'warning'}
                  className={statusColumn}
                >
                  {service.status === 'healthy' ? 'Healthy' : 'Degraded'}
                </Chip>
              </li>
            ))}
          </ul>
          <div
            className={cn(
              'flex items-center gap-2 border-t px-4 py-3.5',
              ui.line
            )}
          >
            {flowPipeline.map((stage, i) => {
              const done = phase > i
              const running = phase === i
              return (
                <span
                  key={stage}
                  className="flex min-w-0 flex-1 items-center gap-2"
                >
                  <Chip
                    tone={done ? 'success' : running ? 'info' : 'neutral'}
                    className="flex-1 justify-center"
                  >
                    {done ? (
                      <Check className="size-3" />
                    ) : running ? (
                      <Spinner />
                    ) : null}
                    {stage}
                  </Chip>
                  {i < flowPipeline.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={cn('shrink-0 text-[12px]', ui.xlight)}
                    >
                      →
                    </span>
                  )}
                </span>
              )
            })}
          </div>
          <StatusRow
            icon={shipped ? <Check /> : <Spinner />}
            status={
              shipped
                ? `PR #${flowPrs[0].number} live in prod`
                : `PR #${flowPrs[0].number} rolling out to ${rollingOut}`
            }
            strong={shipped}
            next={shipped ? 'View deploy' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/**
 * Manage: one service with the alert that affects it and the pull requests
 * behind its deploys, linked automatically.
 */
export function ServiceContextShot({ theme = 'light' }: ShotProps) {
  const service = flowServices[0]
  return (
    <div aria-hidden="true">
      <SnippetStage theme={theme}>
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <FlowIcon size={14} />
              </IconTile>
            }
            title={service.name}
            meta={`In the payments Flow on ${service.cluster}`}
            aside={<Chip tone="warning">Degraded</Chip>}
          />
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <Label>Alerts</Label>
            <div
              className={cn(
                'flex items-center gap-2.5 border px-3 py-2.5',
                radius.inner,
                ui.line,
                ui.fill
              )}
            >
              <Chip tone="danger">Firing</Chip>
              <span className="min-w-0 flex-1">
                <span className="block truncate">5xx rate 4.2%</span>
                <span className={cn('block truncate text-[12px]', ui.xlight)}>
                  From Grafana on /v1/settle
                </span>
              </span>
            </div>
            <Label>Pull requests</Label>
            <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
              {flowPrs.map((pr) => {
                const open = pr.state === 'open'
                return (
                  <li
                    key={pr.number}
                    className="flex items-center gap-2.5"
                  >
                    <PrOpenIcon
                      size={13}
                      className="shrink-0"
                    />
                    <span className="min-w-0 flex-1 truncate">
                      <span className="font-semibold">#{pr.number}</span>{' '}
                      <span className={ui.light}>{pr.title}</span>
                    </span>
                    <Chip
                      tone={open ? 'info' : 'success'}
                      className={statusColumn}
                    >
                      {open ? 'Open' : 'Merged'}
                    </Chip>
                  </li>
                )
              })}
            </ul>
          </div>
          <StatusRow
            icon={<Check />}
            status="Linked automatically"
            next={`Review #${flowPrs[1].number}`}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

const bindingYaml = `bindings:
  read:
    - groupName: payments-readers
  write:
    - groupName: payments-engineers`

const boundComponents = [
  ...flowServices.map((service) => service.name),
  'Pipeline',
  'Previews',
]

/**
 * Govern: one binding on the Flow, applied to every service, the pipeline
 * and every preview.
 */
export function FlowBindingShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(boundComponents.length + 1, {
    stepMs: 550,
  })
  const applied = phase > boundComponents.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <FlowIcon size={14} />
              </IconTile>
            }
            title="payments"
            meta="Bindings from your identity provider"
          />
          <div className="flex flex-col gap-3 px-4 py-3.5">
            <YamlWell source={bindingYaml} />
            <Label>Applies to</Label>
            <div className="flex flex-wrap gap-1.5">
              {boundComponents.map((name, i) => {
                const done = phase > i
                return (
                  <Chip
                    key={name}
                    tone={done ? 'success' : 'neutral'}
                  >
                    {done ? <Check className="size-3" /> : <Spinner />}
                    {name}
                  </Chip>
                )
              })}
            </div>
          </div>
          <StatusRow
            icon={applied ? <Check /> : <Spinner />}
            status={applied ? 'Applied to every component' : 'Applying'}
            strong={applied}
            next={applied ? 'View access' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

const overrideLine = /^\s+(namespace: "|tag:|- host:)/

/**
 * Previews: the PreviewEnvironmentTemplate, with the overrides (namespace,
 * image tag, hostname) highlighted.
 */
export function PreviewTemplateShot({ theme = 'light' }: ShotProps) {
  return (
    <div aria-hidden="true">
      <SnippetStage theme={theme}>
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <FolderIcon size={12} />
              </IconTile>
            }
            title="payments-preview.yaml"
          />
          <div className="px-4 py-3.5">
            <YamlWell
              source={previewTemplateYaml}
              highlight={(line) => overrideLine.test(line)}
            />
          </div>
          <StatusRow
            icon={<Check />}
            status="Template registered"
            next="Open a PR"
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

const preview = flowPreviews[0]
const pr = flowPrs.find((item) => item.number === preview.pr) ?? flowPrs[1]

/**
 * Inline, beside the copy: the PR description with the two opt-in lines.
 * No stage, just the themed card, so it sits in the text column.
 */
export function PrOptInShot({
  theme = 'light',
  lines,
}: ShotProps & { lines: string }) {
  return (
    <div
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className="font-console text-(--s-text)"
    >
      <Card className="shadow-none">
        <CardHeader
          icon={
            <IconTile>
              <PrOpenIcon size={13} />
            </IconTile>
          }
          title={pr.title}
          meta={`PR #${pr.number}`}
          aside={<Chip tone="info">Open</Chip>}
        />
        <div className="flex flex-col gap-2 px-4 py-3.5">
          <Label>Description</Label>
          <div
            className={cn(
              'font-console-mono overflow-x-auto border bg-(--s-well) px-3 py-2.5 text-[11px] leading-[1.7] whitespace-pre',
              radius.inner,
              ui.line
            )}
          >
            {lines}
          </div>
        </div>
      </Card>
    </div>
  )
}

const guardrails = [
  'Same cluster as payments-api-dev',
  'Namespace prefixed with payments',
  'Flow bindings apply',
]

/**
 * Feedback and guardrails: Plural comments on the PR once the preview is
 * up, and the preview passes the guardrails that keep it in its tenant.
 */
export function PreviewFeedbackShot({ theme = 'light' }: ShotProps) {
  // 0 deploying, 1..3 guardrails pass, 4 ready
  const { ref, phase } = useLoopPhase(guardrails.length + 1)
  const ready = phase > guardrails.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<AgentAvatar size={24} />}
            title="Plural"
            meta={`Commented on PR #${preview.pr}`}
            aside={
              ready ? (
                <Chip
                  tone="success"
                  className={statusColumn}
                >
                  Ready
                </Chip>
              ) : (
                <Chip
                  tone="info"
                  className={statusColumn}
                >
                  <Spinner /> Deploying
                </Chip>
              )
            }
          />
          <div className="flex flex-col gap-2 px-4 py-3.5">
            <span>
              {ready ? 'Preview environment is ready' : 'Deploying preview'}
            </span>
            <span
              className={cn(
                'font-console-mono block truncate border px-2.5 py-1.5 text-[11px]',
                radius.inner,
                ui.line,
                ui.fill
              )}
            >
              {preview.host}
            </span>
            <span className={cn('text-[12px]', ui.xlight)}>
              Updates on every push, deleted when the PR closes
            </span>
          </div>
          <StatusRow
            icon={ready ? <Check /> : <Spinner />}
            status={
              ready
                ? `Deployed sha-${preview.sha}`
                : `Building sha-${preview.sha}`
            }
            strong={ready}
            next={ready ? 'Open preview' : undefined}
          />
        </Card>
        <Connector />
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <Check />
              </IconTile>
            }
            title="Guardrails"
          />
          <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
            {guardrails.map((rule, i) => (
              <li key={rule}>
                <Reveal
                  show={phase > i}
                  className="flex items-center gap-2.5"
                >
                  <Check />
                  <span className="truncate">{rule}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </Card>
      </SnippetStage>
    </div>
  )
}
