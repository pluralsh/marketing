'use client'

import { AnimatePresence, motion } from 'motion/react'

import {
  liquidLines,
  pipelineStages,
  terraformLines,
} from '@/content/products/fleet-scale-gitops'
import { cn } from '@/utils/cn'

import { GitPullIcon, KubernetesAltIcon, StackIcon } from '../consoleIcons'
import {
  actionButton,
  Card,
  Check,
  Chip,
  Connector,
  Cursor,
  doneButton,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the Fleet Scale GitOps page. Built on the shot kit; see
 * docs/product-shots.md. Names (eks-prod, mgmt-use1, external-dns, the
 * Terraform and Liquid snippets, the pipeline stages) come from the page's own
 * content; extra cluster names, the project and the SSO group are
 * illustrative.
 */

/** Square icon tile for a card header. */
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

/** Card header: icon, title with a second line, and a chip on the right. */
function CardHeader({
  icon,
  title,
  sub,
  mono,
  chip,
}: {
  icon?: React.ReactNode
  title: string
  sub?: string
  mono?: boolean
  chip?: React.ReactNode
}) {
  return (
    <div className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}>
      {icon && <IconTile>{icon}</IconTile>}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate font-semibold',
            mono && 'font-console-mono text-[12px]'
          )}
        >
          {title}
        </span>
        {sub && (
          <span className={cn('block truncate text-[12px]', ui.xlight)}>
            {sub}
          </span>
        )}
      </span>
      {chip}
    </div>
  )
}

/** Card footer: status on the left, the next step on the right. */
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
        'flex min-h-11 items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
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

/** A framed code well for the snippets that genuinely need code. */
function CodeWell({
  lines,
  highlight,
}: {
  lines: readonly string[]
  highlight: RegExp
}) {
  return (
    <div
      className={cn(
        'font-console-mono overflow-x-auto border py-2 text-[11px] leading-[1.7] whitespace-pre',
        radius.inner,
        ui.line,
        'bg-(--s-well)'
      )}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          className={cn('px-3', ui.light)}
        >
          {line.split(highlight).map((part, j) =>
            j % 2 === 1 ? (
              <span
                key={j}
                className="font-semibold text-(--s-action)"
              >
                {part}
              </span>
            ) : (
              part
            )
          )}
        </div>
      ))}
    </div>
  )
}

const fadeIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.35 },
}

/* ------------------------------------------------------------------------ */

const stackSteps = [
  { name: 'Plan', detail: 'Posted to the pull request' },
  { name: 'Review', detail: 'Approval required' },
  { name: 'Apply', detail: 'Runs on mgmt-use1' },
]

const stepChip = 'w-[88px] justify-center'

/**
 * IaC stacks: a commit to main plans the eks-prod stack, the plan waits in
 * the PR for approval, then it applies on a cluster next to the resources.
 */
export function StackRunShot({ theme = 'light' }: { theme?: ShotTheme }) {
  // 0 planning, 1 plan posted, 2 approved, 3 applying, 4 applied
  const { ref, phase } = useLoopPhase(4)
  const applied = phase >= 4

  function chipFor(step: number) {
    if (step === 0)
      return phase >= 1 ? (
        <Chip
          tone="info"
          className={stepChip}
        >
          Posted
        </Chip>
      ) : (
        <Chip className={stepChip}>
          <Spinner /> Planning
        </Chip>
      )
    if (step === 1)
      return phase >= 2 ? (
        <Chip
          tone="success"
          className={stepChip}
        >
          Approved
        </Chip>
      ) : (
        <Chip
          tone={phase >= 1 ? 'warning' : 'neutral'}
          className={stepChip}
        >
          {phase >= 1 ? 'Waiting' : 'Queued'}
        </Chip>
      )
    if (applied)
      return (
        <Chip
          tone="success"
          className={stepChip}
        >
          Applied
        </Chip>
      )
    if (phase >= 3)
      return (
        <Chip
          tone="info"
          className={stepChip}
        >
          <Spinner /> Applying
        </Chip>
      )
    return <Chip className={stepChip}>Queued</Chip>
  }

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<StackIcon size={14} />}
          title="eks-prod"
          sub="New commit on main"
          chip={<Chip>Terraform</Chip>}
        />
        <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
          {stackSteps.map((step, i) => {
            const done = [phase >= 1, phase >= 2, applied][i]
            return (
              <li
                key={step.name}
                className="flex items-center gap-3"
              >
                <span className="flex w-3.5 shrink-0 justify-center">
                  {done ? (
                    <Check />
                  ) : (
                    <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{step.name}</span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {step.detail}
                  </span>
                </span>
                {chipFor(i)}
              </li>
            )
          })}
        </ul>
        <StatusRow
          icon={phase >= 1 ? <Check /> : <Spinner />}
          status={
            applied
              ? 'Applied on mgmt-use1'
              : phase >= 2
                ? 'Approved by you'
                : phase >= 1
                  ? 'Plan ready'
                  : 'Planning eks-prod'
          }
          strong={phase >= 1}
          next={
            applied
              ? 'View run'
              : phase >= 2
                ? 'Applying'
                : phase >= 1
                  ? 'Review plan'
                  : undefined
          }
          pending={phase >= 2 && !applied}
        />
      </Card>
    </SnippetStage>
  )
}

/* ------------------------------------------------------------------------ */

const tfHighlight = /(\bdomain\b|externaldnsRoleArn)/
const liquidHighlight = /(\{\{.*?\}\})/

/**
 * Terraform to Helm: metadata set on the cluster in Terraform is templated
 * into the Helm values at deploy time. Static.
 */
export function TerraformToHelmShot({
  theme = 'light',
}: {
  theme?: ShotTheme
}) {
  return (
    <SnippetStage theme={theme}>
      <div className="flex flex-col">
        <Card>
          <CardHeader
            icon={<StackIcon size={14} />}
            title="cluster.tf"
            sub="terraform/eks-prod"
            mono
            chip={<Chip>Terraform</Chip>}
          />
          <div className="p-3">
            <CodeWell
              lines={terraformLines}
              highlight={tfHighlight}
            />
          </div>
        </Card>
        <Connector />
        <Card>
          <CardHeader
            icon={<KubernetesAltIcon size={14} />}
            title="externaldns.yaml.liquid"
            sub="helm-values"
            mono
            chip={<Chip>Helm</Chip>}
          />
          <div className="p-3">
            <CodeWell
              lines={liquidLines}
              highlight={liquidHighlight}
            />
          </div>
          <StatusRow
            icon={<Check />}
            status="Values rendered for eks-prod"
            strong
            next="Deploy"
          />
        </Card>
      </div>
    </SnippetStage>
  )
}

/* ------------------------------------------------------------------------ */

const tree = [
  { depth: 0, kind: 'Project', name: 'infra' },
  { depth: 1, kind: 'Stack', name: 'eks-prod' },
  { depth: 1, kind: 'Cluster', name: 'eks-prod' },
  { depth: 2, kind: 'Service', name: 'external-dns' },
]

/**
 * Hierarchy: one binding on a project, and the permission flows down to its
 * stacks, clusters and services.
 */
export function HierarchyShot({ theme = 'light' }: { theme?: ShotTheme }) {
  const { ref, phase } = useLoopPhase(tree.length - 1, { stepMs: 650 })

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          title="platform-team"
          sub="SSO group"
          chip={<Chip tone="info">Write</Chip>}
        />
        <ul className="m-0 flex list-none flex-col px-4 py-2">
          {tree.map((node, i) => {
            const inherited = i > 0 && phase >= i
            return (
              <li
                key={`${node.kind}-${node.name}`}
                style={{ paddingLeft: node.depth * 20 }}
                className={cn(
                  'flex items-center gap-3 border-b py-2.5 last:border-b-0',
                  ui.line
                )}
              >
                {node.depth > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn('-mr-1 shrink-0', ui.xlight)}
                  >
                    └
                  </span>
                )}
                <span className={cn('w-14 shrink-0 text-[12px]', ui.xlight)}>
                  {node.kind}
                </span>
                <span className="font-console-mono min-w-0 flex-1 truncate text-[11px]">
                  {node.name}
                </span>
                {i === 0 ? (
                  <Chip
                    tone="info"
                    className="w-[76px] justify-center"
                  >
                    Granted
                  </Chip>
                ) : (
                  <Chip
                    tone={inherited ? 'success' : 'neutral'}
                    className="w-[76px] justify-center"
                  >
                    {inherited ? 'Inherited' : <Spinner />}
                  </Chip>
                )}
              </li>
            )
          })}
        </ul>
        <StatusRow
          icon={<Check />}
          status="One binding, mapped to SSO"
          strong
        />
      </Card>
    </SnippetStage>
  )
}

/* ------------------------------------------------------------------------ */

const eksClusters = ['eks-prod', 'eks-staging', 'eks-dev']
const NEW_CLUSTER = 'eks-prod-eu'

/**
 * Global services: external-dns targets every cluster tagged fabric: eks.
 * A new cluster registers and picks the service up on its own.
 */
export function GlobalServiceShot({ theme = 'dark' }: { theme?: ShotTheme }) {
  // 0 three synced, 1 new cluster joins, 2 installing, 3 healthy
  const { ref, phase } = useLoopPhase(3, { stepMs: 1000 })
  const joined = phase >= 1
  const healthy = phase >= 3

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<KubernetesAltIcon size={14} />}
          title="external-dns"
          sub="Global service"
          chip={
            <Chip className="font-console-mono font-normal">fabric: eks</Chip>
          }
        />
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {eksClusters.map((name) => (
            <li
              key={name}
              className="flex items-center gap-3"
            >
              <span className="font-console-mono min-w-0 flex-1 truncate text-[11px]">
                {name}
              </span>
              <Chip
                tone="success"
                className="w-[92px] justify-center"
              >
                Healthy
              </Chip>
            </li>
          ))}
          <AnimatePresence initial={false}>
            {joined && (
              <motion.li
                {...fadeIn}
                className="flex items-center gap-3"
              >
                <span className="font-console-mono min-w-0 flex-1 truncate text-[11px]">
                  {NEW_CLUSTER}
                </span>
                <Chip
                  tone={healthy ? 'success' : 'info'}
                  className="w-[92px] justify-center"
                >
                  {healthy ? (
                    'Healthy'
                  ) : phase >= 2 ? (
                    <>
                      <Spinner /> Installing
                    </>
                  ) : (
                    'Registered'
                  )}
                </Chip>
              </motion.li>
            )}
          </AnimatePresence>
        </ul>
        <StatusRow
          icon={joined && !healthy ? <Spinner /> : <Check />}
          status={
            healthy
              ? 'Running on 4 clusters'
              : joined
                ? `${NEW_CLUSTER} matched the tag`
                : 'Running on 3 clusters'
          }
          strong={!joined || healthy}
          next="Watching for new clusters"
          pending
        />
      </Card>
    </SnippetStage>
  )
}

/* ------------------------------------------------------------------------ */

/**
 * Pipelines: dev and staging are healthy, prod (940 clusters) waits at an
 * approval gate. Your cursor approves it and the promotion goes out.
 * Visitors can click Approve themselves.
 */
export function PipelineShot({ theme = 'dark' }: { theme?: ShotTheme }) {
  // 0 waiting, 1 cursor on Approve, 2 approved, 3 promoting, 4 promoted
  const APPROVE = 2
  const { ref, phase, takeOver } = useLoopPhase(4, {
    stepMs: 900,
    holdMs: 3000,
  })
  const approved = phase >= APPROVE
  const promoted = phase >= 4

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<GitPullIcon size={14} />}
          title="external-dns"
          sub="Pipeline"
          chip={<Chip className="font-console-mono font-normal">v6.31.4</Chip>}
        />
        <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
          {pipelineStages.map((stage) => {
            const gate = !stage.done
            return (
              <li
                key={stage.name}
                className="flex items-center gap-3"
              >
                <span className="flex w-3.5 shrink-0 justify-center">
                  {!gate || promoted ? (
                    <Check />
                  ) : phase >= 3 ? (
                    <Spinner />
                  ) : (
                    <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{stage.name}</span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {stage.clusters} clusters
                  </span>
                </span>
                <PipelineChip
                  gate={gate}
                  status={stage.status}
                  phase={phase}
                />
              </li>
            )
          })}
        </ul>
        <div
          className={cn(
            'flex min-h-11 items-center justify-between gap-3 border-t px-4 py-2.5 text-[12px]',
            ui.line
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <Check />
            <span className="truncate font-semibold">
              {approved ? 'Approved by you' : 'Staging passed its sentinel'}
            </span>
          </span>
          <button
            type="button"
            onClick={() => takeOver(APPROVE)}
            disabled={approved}
            className={cn(
              'inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
              radius.inner,
              approved ? cn('cursor-default', doneButton) : actionButton
            )}
          >
            {approved && <Check />}
            {approved ? 'Approved' : 'Approve'}
          </button>
        </div>
      </Card>
      <Cursor
        at={
          phase >= 1
            ? { left: 'calc(100% - 52px)', top: 'calc(100% - 26px)' }
            : { left: '62%', top: '38%' }
        }
        pressed={phase === APPROVE}
      />
    </SnippetStage>
  )
}

const pipelineChip = 'w-[118px] justify-center'

function PipelineChip({
  gate,
  status,
  phase,
}: {
  gate: boolean
  status: string
  phase: number
}) {
  if (!gate)
    return (
      <Chip
        tone="success"
        className={pipelineChip}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Chip>
    )
  if (phase >= 4)
    return (
      <Chip
        tone="success"
        className={pipelineChip}
      >
        Promoted
      </Chip>
    )
  if (phase >= 3)
    return (
      <Chip
        tone="info"
        className={pipelineChip}
      >
        <Spinner /> Promoting
      </Chip>
    )
  return (
    <Chip
      tone="warning"
      className={pipelineChip}
    >
      Needs approval
    </Chip>
  )
}
