'use client'

import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { KubernetesAltIcon, PrOpenIcon, StackIcon } from '../consoleIcons'
import {
  actionButton,
  AgentAvatar,
  Card,
  Check,
  Chip,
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
 * Product shots for infrastructure as code (Stacks), policy as code and
 * access. Built on the shot kit; see docs/product-shots.md. Labels follow
 * the console (stack run statuses, run steps, Gatekeeper columns, read and
 * write permissions with user and group bindings). Stack, cluster, repo,
 * commit and group names are illustrative (acme/infra, prod-us-east), not
 * the Workbenches demo.
 */

type ShotProps = { theme?: ShotTheme }

/* ── Shared pieces ──────────────────────────────────────────────────────── */

/** Square icon tile for a card header or row. */
function IconTile({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo,
        className
      )}
    >
      {children}
    </span>
  )
}

/** Card header: icon, title with a second line, and an optional aside. */
function CardHeader({
  icon,
  title,
  sub,
  subMono,
  aside,
}: {
  icon?: React.ReactNode
  title: string
  sub?: string
  subMono?: boolean
  aside?: React.ReactNode
}) {
  return (
    <div className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}>
      {icon && <IconTile>{icon}</IconTile>}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {sub && (
          <span
            className={cn(
              'block truncate',
              subMono ? 'font-console-mono text-[11px]' : 'text-[12px]',
              ui.xlight
            )}
          >
            {sub}
          </span>
        )}
      </span>
      {aside}
    </div>
  )
}

/** Card footer: status on the left, the next step (or a button) on the right. */
function StatusRow({
  icon,
  status,
  strong,
  next,
  pending,
  children,
}: React.PropsWithChildren<{
  icon: React.ReactNode
  status: string
  strong?: boolean
  next?: string
  pending?: boolean
}>) {
  return (
    <div
      className={cn(
        'flex min-h-12 items-center justify-between gap-3 border-t px-4 py-2.5 text-[12px]',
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
      {children}
    </div>
  )
}

/** Approve button: quiet action tint, success tint once approved. */
function ApproveButton({
  approved,
  onClick,
}: {
  approved: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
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
  )
}

/** The Terraform mark, in its brand purple. */
function TerraformMark({ size = 14 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="#844FBA"
    >
      <path d="M8.6 4.3l5.6 3.2v6.5L8.6 10.8z" />
      <path d="M14.9 7.5l5.6-3.2v6.5l-5.6 3.2z" />
      <path d="M2.3 0.6l5.6 3.2v6.5L2.3 7.1z" />
      <path d="M8.6 11.6l5.6 3.2v6.5l-5.6-3.2z" />
    </svg>
  )
}

/** Console run statuses (StackStatusChip): label and chip tone. */
const runStatus = {
  queued: { label: 'Queued', tone: 'neutral' },
  running: { label: 'Running', tone: 'info' },
  approval: { label: 'Pending approval', tone: 'warning' },
  failed: { label: 'Failed', tone: 'danger' },
  succeeded: { label: 'Succeeded', tone: 'success' },
} as const

type RunStatus = keyof typeof runStatus

const statusChip = 'w-[120px] justify-center'

function RunStatusChip({ status }: { status: RunStatus }) {
  const { label, tone } = runStatus[status]
  return (
    <Chip
      tone={tone}
      className={statusChip}
    >
      {status === 'running' && <Spinner />}
      {label}
    </Chip>
  )
}

/** Code well; lines truncate instead of scrolling so nothing overflows. */
function CodeWell({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'font-console-mono border py-2 text-[11px] leading-[1.7]',
        radius.inner,
        ui.line,
        'bg-(--s-well)'
      )}
    >
      {children}
    </div>
  )
}

function CodeLine({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'overflow-hidden px-3 text-ellipsis whitespace-pre',
        ui.light,
        className
      )}
    >
      {children}
    </div>
  )
}

const fadeIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.35 },
}

/* ── Stack runs ─────────────────────────────────────────────────────────── */

const stacks = [
  { name: 'prod-us-east', type: 'Terraform', live: true },
  { name: 'network-core', type: 'Terraform' },
  { name: 'payments-db', type: 'Pulumi' },
  { name: 'bastion-hosts', type: 'Ansible', queued: true },
]

const runs: {
  message: string
  sha: string
  when: string
  status?: RunStatus
}[] = [
  { message: 'Bump node pool to 1.31', sha: '4f2a9c1', when: 'just now' },
  {
    message: 'Add NAT gateway to private subnets',
    sha: '9b1e07d',
    when: '2h ago',
    status: 'succeeded',
  },
  {
    message: 'Rotate KMS key alias',
    sha: 'a3c55e2',
    when: '5h ago',
    status: 'failed',
  },
  {
    message: 'Fix default chart version',
    sha: '0a8c0ab',
    when: '1d ago',
    status: 'succeeded',
  },
]

/**
 * Stack runs: every commit to the stack's repo becomes a run. The newest
 * plans, waits for approval, your cursor approves it and it applies. From
 * 720px wide the stack list sits beside the runs (hero layout).
 */
export function StackRunsShot({ theme = 'light' }: ShotProps) {
  // 0 planning, 1 pending approval, 2 approved (applying), 3 succeeded
  const APPROVE = 2
  const { ref, phase, takeOver } = useLoopPhase(3, {
    stepMs: 1100,
    holdMs: 3000,
  })
  const approved = phase >= APPROVE
  const live: RunStatus =
    phase >= 3 ? 'succeeded' : phase === 1 ? 'approval' : 'running'

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="[&>div]:max-w-[860px]"
    >
      <div className="@container">
        <div className="flex items-start gap-4">
          <Card className="hidden w-[250px] shrink-0 @[720px]:block">
            <div className={cn('border-b p-3', ui.line)}>
              <div
                className={cn(
                  'flex h-8 items-center border px-3 text-[12px]',
                  radius.inner,
                  ui.line,
                  ui.xlight
                )}
              >
                Search stacks
              </div>
            </div>
            <ul className="m-0 flex list-none flex-col gap-1 p-2">
              {stacks.map((stack) => (
                <li
                  key={stack.name}
                  className={cn(
                    'flex items-center gap-2.5 px-2 py-2',
                    radius.inner,
                    stack.live && ui.fillTwo
                  )}
                >
                  <IconTile className="size-6">
                    {stack.type === 'Terraform' ? (
                      <TerraformMark size={13} />
                    ) : (
                      <StackIcon size={12} />
                    )}
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {stack.name}
                    </span>
                    <span className={cn('block text-[12px]', ui.xlight)}>
                      {stack.type}
                    </span>
                  </span>
                  <span className="flex w-3.5 shrink-0 justify-center">
                    {stack.queued ? (
                      <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
                    ) : stack.live && phase < 3 ? (
                      <Spinner />
                    ) : (
                      <Check />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="@container min-w-0 flex-1">
            <CardHeader
              icon={<TerraformMark />}
              title="prod-us-east"
              sub="acme/infra"
              subMono
              aside={<Chip>Runs</Chip>}
            />
            <ul className="m-0 flex list-none flex-col px-4 py-1.5">
              {runs.map((run, i) => (
                <li
                  key={run.sha}
                  className={cn(
                    'flex items-center gap-3 border-b py-2.5 last:border-b-0',
                    ui.line
                  )}
                >
                  <IconTile className="hidden size-6 @[400px]:flex">
                    <StackIcon size={12} />
                  </IconTile>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {run.message}
                    </span>
                    <span
                      className={cn(
                        'flex items-center gap-2 text-[12px]',
                        ui.xlight
                      )}
                    >
                      <span className="font-console-mono text-[11px]">
                        {run.sha}
                      </span>
                      <span className="truncate">{run.when}</span>
                    </span>
                  </span>
                  <RunStatusChip status={i === 0 ? live : run.status!} />
                </li>
              ))}
            </ul>
            <StatusRow
              icon={phase === 0 ? <Spinner /> : <Check />}
              status={
                phase >= 3
                  ? 'Applied 4f2a9c1'
                  : approved
                    ? 'Approved by you'
                    : phase === 1
                      ? 'Plan ready'
                      : 'Planning 4f2a9c1'
              }
              strong={phase >= 1}
            >
              {phase >= 1 && (
                <ApproveButton
                  approved={approved}
                  onClick={() => takeOver(APPROVE)}
                />
              )}
            </StatusRow>
          </Card>
        </div>
      </div>
      <Cursor
        at={
          phase >= 1
            ? { left: 'calc(100% - 52px)', top: 'calc(100% - 26px)' }
            : { left: '70%', top: '40%' }
        }
        pressed={phase === APPROVE}
      />
    </SnippetStage>
  )
}

/* ── Stack manifest ─────────────────────────────────────────────────────── */

// An InfrastructureStack, trimmed to the fields that tell the story.
const stackYaml = [
  'kind: InfrastructureStack',
  'metadata:',
  '  name: eks-fleet',
  'spec:',
  '  type: TERRAFORM',
  '  approval: true',
  '  repositoryRef:',
  '    name: acme-infra',
  '  git:',
  '    ref: main',
  '    folder: terraform/eks-fleet',
]

function YamlLine({ line }: { line: string }) {
  const match = /^(\s*)([\w.]+:)(.*)$/.exec(line)
  if (!match) return <CodeLine>{line}</CodeLine>
  const [, indent, key, value] = match
  return (
    <CodeLine>
      {indent}
      <span className="text-(--s-action)">{key}</span>
      <span className="text-(--s-text)">{value}</span>
    </CodeLine>
  )
}

const fleet = [
  { name: 'prod-us-east', region: 'us-east-1' },
  { name: 'prod-eu', region: 'eu-west-1' },
]
const NEW_CLUSTER = { name: 'prod-ap', region: 'ap-southeast-1' }

/**
 * Infrastructure as a declarative stack: one InfrastructureStack in git
 * points Plural at the Terraform, and the clusters it defines come up. A
 * new cluster added to the code appears and turns healthy. Side by side
 * from 720px wide.
 */
export function StackManifestShot({ theme = 'light' }: ShotProps) {
  // 0 applying, 1 new cluster provisioning, 2 healthy
  const { ref, phase } = useLoopPhase(2, { stepMs: 1200 })
  const joined = phase >= 1
  const healthy = phase >= 2

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="[&>div]:max-w-[900px]"
    >
      <div className="@container">
        <div className="flex flex-col @[720px]:flex-row @[720px]:items-center">
          <Card className="min-w-0 @[720px]:flex-1">
            <CardHeader
              icon={<StackIcon size={14} />}
              title="eks-fleet.yaml"
              sub="acme/infra"
              subMono
              aside={<Chip>Stack</Chip>}
            />
            <div className="p-3">
              <CodeWell>
                {stackYaml.map((line) => (
                  <YamlLine
                    key={line}
                    line={line}
                  />
                ))}
              </CodeWell>
            </div>
          </Card>
          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 self-center bg-(--s-line-strong) @[720px]:h-px @[720px]:w-6"
          />
          <Card className="min-w-0 @[720px]:flex-1">
            <CardHeader
              icon={<KubernetesAltIcon size={14} />}
              title="Clusters"
              sub="Provisioned by eks-fleet"
            />
            <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
              {fleet.map((cluster) => (
                <ClusterRow
                  key={cluster.name}
                  {...cluster}
                >
                  <Chip
                    tone="success"
                    className="w-[100px] justify-center"
                  >
                    Healthy
                  </Chip>
                </ClusterRow>
              ))}
              <AnimatePresence initial={false}>
                {joined && (
                  <motion.li {...fadeIn}>
                    <ClusterRow {...NEW_CLUSTER}>
                      <Chip
                        tone={healthy ? 'success' : 'info'}
                        className="w-[100px] justify-center"
                      >
                        {healthy ? (
                          'Healthy'
                        ) : (
                          <>
                            <Spinner /> Provisioning
                          </>
                        )}
                      </Chip>
                    </ClusterRow>
                  </motion.li>
                )}
              </AnimatePresence>
            </ul>
            <StatusRow
              icon={healthy ? <Check /> : <Spinner />}
              status={
                healthy ? 'Applied from one commit' : 'Applying eks-fleet'
              }
              strong={healthy}
              next={healthy ? 'View stack' : undefined}
            />
          </Card>
        </div>
      </div>
    </SnippetStage>
  )
}

function ClusterRow({
  name,
  region,
  children,
}: React.PropsWithChildren<{ name: string; region: string }>) {
  return (
    <div className="flex items-center gap-3">
      <span className="min-w-0 flex-1">
        <span className="font-console-mono block truncate text-[11px]">
          {name}
        </span>
        <span className={cn('block truncate text-[12px]', ui.xlight)}>
          {region}
        </span>
      </span>
      {children}
    </div>
  )
}

/* ── Stack plan ─────────────────────────────────────────────────────────── */

const planLines = [
  'aws_db_subnet_group.payments: Refreshing state...',
  'aws_db_instance.primary: Refreshing state...',
  '# aws_db_instance.replica will be created',
  '+ resource "aws_db_instance" "replica" {',
  '+   instance_class      = "db.r6g.large"',
  '+   replicate_source_db = "payments-primary"',
  '  }',
  'Plan: 1 to add, 0 to change, 0 to destroy.',
]

/**
 * Plans in review: a run on the payments-db stack streams its terraform plan
 * into the console, waits for approval, then applies. Nobody runs apply
 * from a laptop with elevated credentials.
 */
export function StackPlanShot({ theme = 'dark' }: ShotProps) {
  const PLANNED = planLines.length
  const APPROVE = PLANNED + 1
  // 0..PLANNED lines stream in, APPROVE approved and applying, +1 succeeded
  const { ref, phase, takeOver } = useLoopPhase(APPROVE + 1, {
    stepMs: 520,
    holdMs: 3000,
  })
  const planned = phase >= PLANNED
  const approved = phase >= APPROVE
  const applied = phase > APPROVE
  const status: RunStatus = applied
    ? 'succeeded'
    : planned && !approved
      ? 'approval'
      : 'running'

  const steps = [
    { cmd: 'terraform init', done: true },
    { cmd: 'terraform plan', done: planned, open: true },
    { cmd: 'terraform apply', done: applied, running: approved && !applied },
  ]

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="[&>div]:max-w-[560px]"
    >
      <Card className="@container">
        <CardHeader
          icon={<PrOpenIcon size={14} />}
          title="Add read replica"
          sub="payments-db"
          subMono
          aside={
            <span className="hidden @[420px]:flex">
              <RunStatusChip status={status} />
            </span>
          }
        />
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {steps.map((step) => (
            <li key={step.cmd}>
              <div className="flex items-center gap-2.5">
                <span className="flex w-3.5 shrink-0 justify-center">
                  {step.done ? (
                    <Check />
                  ) : step.running || (step.open && !planned) ? (
                    <Spinner />
                  ) : (
                    <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
                  )}
                </span>
                <span className="font-console-mono min-w-0 truncate text-[11px]">
                  {step.cmd}
                </span>
              </div>
              {step.open && (
                <div className="mt-2">
                  <CodeWell>
                    {planLines.map((line, i) => (
                      <Reveal
                        key={line}
                        show={phase > i}
                      >
                        <CodeLine
                          className={cn(
                            line.startsWith('+') && 'text-(--s-success)',
                            line.startsWith('#') && ui.xlight,
                            line.startsWith('Plan:') &&
                              'font-semibold text-(--s-text)'
                          )}
                        >
                          {line}
                        </CodeLine>
                      </Reveal>
                    ))}
                  </CodeWell>
                </div>
              )}
            </li>
          ))}
        </ul>
        <StatusRow
          icon={planned ? <Check /> : <Spinner />}
          status={
            applied
              ? 'Replica created'
              : approved
                ? 'Approved by you'
                : planned
                  ? 'Pending approval'
                  : 'Planning'
          }
          strong={planned}
        >
          {planned && (
            <ApproveButton
              approved={approved}
              onClick={() => takeOver(APPROVE)}
            />
          )}
        </StatusRow>
      </Card>
      <Cursor
        at={
          planned
            ? { left: 'calc(100% - 52px)', top: 'calc(100% - 26px)' }
            : { left: '72%', top: '30%' }
        }
        pressed={phase === APPROVE}
      />
    </SnippetStage>
  )
}

/* ── Infrastructure search ──────────────────────────────────────────────── */

const QUERY = 'Which databases aren’t encrypted at rest?'

const matches = [
  {
    address: 'aws_db_instance.reporting',
    stack: 'data-platform',
    detail: 'storage_encrypted = false',
  },
  {
    address: 'aws_rds_cluster.billing_legacy',
    stack: 'billing',
    detail: 'storage_encrypted = false',
  },
]

/**
 * Semantic search over infrastructure state: a plain-language question,
 * answered from every indexed Terraform state file, with the resource and
 * the stack it lives in.
 */
export function InfraSearchShot({ theme = 'light' }: ShotProps) {
  // 0 searching, 1..n results, n+1 done
  const { ref, phase } = useLoopPhase(matches.length + 1, { stepMs: 900 })
  const done = phase > matches.length

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <div
          className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}
        >
          <AgentAvatar size={22} />
          <span className="min-w-0 flex-1 font-semibold">{QUERY}</span>
        </div>
        <div className="px-4 pt-3 text-[12px]">
          <span className={cn('flex items-center gap-2', ui.xlight)}>
            {done ? <Check /> : <Spinner />}
            {done ? 'Found 2 resources' : 'Searching stack state'}
          </span>
        </div>
        <ul className="m-0 flex min-h-[124px] list-none flex-col gap-2 px-4 py-3">
          {matches.map((match, i) => (
            <li key={match.address}>
              <Reveal
                show={phase > i}
                className={cn(
                  'flex items-center gap-3 border px-3 py-2.5',
                  radius.inner,
                  ui.line,
                  ui.fill
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="font-console-mono block truncate text-[11px] font-semibold">
                    {match.address}
                  </span>
                  <span
                    className={cn(
                      'font-console-mono block truncate text-[11px]',
                      'text-(--s-danger)'
                    )}
                  >
                    {match.detail}
                  </span>
                </span>
                <Chip className="font-console-mono font-normal">
                  {match.stack}
                </Chip>
              </Reveal>
            </li>
          ))}
        </ul>
        <StatusRow
          icon={done ? <Check /> : <Spinner />}
          status={done ? 'Searched 142 state files' : 'Reading the index'}
          strong={done}
          next={done ? 'Open fix PR' : undefined}
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Policy enforcement ─────────────────────────────────────────────────── */

const policies = [
  { name: 'require-resource-limits', cluster: 'prod-us-east', violations: 0 },
  { name: 'block-privileged-containers', cluster: 'prod-eu', violations: 2 },
  { name: 'disallow-latest-tag', cluster: 'staging-us', violations: 0 },
  { name: 'required-owner-label', cluster: 'prod-us-east', violations: 0 },
]

/**
 * Policy as code: Gatekeeper policies checked on every cluster. Two
 * privileged containers on prod-eu get a fix PR and the count drops to 0.
 */
export function PolicyFixShot({ theme = 'light' }: ShotProps) {
  // 0 violations found, 1 fix PR opened, 2 passing
  const { ref, phase } = useLoopPhase(2, { stepMs: 1300 })
  const fixed = phase >= 2

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<KubernetesAltIcon size={14} />}
          title="Gatekeeper"
          sub="Every cluster"
          aside={<Chip>Violations</Chip>}
        />
        <ul className="m-0 flex list-none flex-col px-4 py-1.5">
          {policies.map((policy) => {
            const count = fixed ? 0 : policy.violations
            return (
              <li
                key={policy.name}
                className={cn(
                  'flex items-center gap-3 border-b py-2.5 last:border-b-0',
                  ui.line
                )}
              >
                <span className="min-w-0 flex-1">
                  <span className="font-console-mono block truncate text-[11px] font-semibold">
                    {policy.name}
                  </span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {policy.cluster}
                  </span>
                </span>
                <Chip
                  tone={count ? 'danger' : 'success'}
                  className="w-[44px] justify-center"
                >
                  {count}
                </Chip>
              </li>
            )
          })}
        </ul>
        <StatusRow
          icon={fixed ? <Check /> : phase === 1 ? <Spinner /> : <Check />}
          status={
            fixed
              ? 'All policies passing'
              : phase === 1
                ? 'Fix PR opened for prod-eu'
                : '2 violations on prod-eu'
          }
          strong={fixed || phase === 0}
          next={fixed ? 'Compliance report' : 'Fixing'}
          pending={!fixed}
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Permissions ────────────────────────────────────────────────────────── */

const NEW_GROUP = 'platform-team'

/**
 * RBAC with SSO: read and write permissions on a stack, as user and group
 * bindings. A group from your identity provider gets write access. Columns
 * sit side by side from 420px wide.
 */
export function PermissionsShot({ theme = 'light' }: ShotProps) {
  // 0 as is, 1 typing the group, 2 bound
  const { ref, phase } = useLoopPhase(2, { stepMs: 1100 })
  const bound = phase >= 2

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card className="@container">
        <CardHeader
          icon={<StackIcon size={14} />}
          title="Stack permissions"
          sub="prod-us-east"
          subMono
          aside={<Chip tone="info">SSO</Chip>}
        />
        <div className="grid gap-x-5 gap-y-4 px-4 py-3.5 @[420px]:grid-cols-2">
          <PermissionColumn
            type="Read"
            users={['oncall@acme.dev']}
            groups={['developers']}
          />
          <PermissionColumn
            type="Write"
            users={[]}
            groups={bound ? ['admins', NEW_GROUP] : ['admins']}
            typing={phase === 1 ? NEW_GROUP : undefined}
          />
        </div>
        <StatusRow
          icon={bound ? <Check /> : <Spinner />}
          status={
            bound ? `${NEW_GROUP} can apply runs` : 'Adding a group binding'
          }
          strong={bound}
        />
      </Card>
    </SnippetStage>
  )
}

function PermissionColumn({
  type,
  users,
  groups,
  typing,
}: {
  type: 'Read' | 'Write'
  users: string[]
  groups: string[]
  typing?: string
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <span
        className={cn(
          'text-[11px] font-semibold tracking-wide uppercase',
          ui.xlight
        )}
      >
        {type} permissions
      </span>
      <Binding
        label="User bindings"
        placeholder="Search for user"
        values={users}
      />
      <Binding
        label="Group bindings"
        placeholder="Search for group"
        values={groups}
        typing={typing}
      />
    </div>
  )
}

function Binding({
  label,
  placeholder,
  values,
  typing,
}: {
  label: string
  placeholder: string
  values: string[]
  typing?: string
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[12px] font-semibold">{label}</span>
      <div
        className={cn(
          'flex h-8 items-center border px-2.5 text-[12px] transition-colors',
          radius.inner,
          typing ? 'border-(--s-action-line)' : ui.line,
          ui.fill
        )}
      >
        {typing ? (
          <span className="truncate">
            {typing}
            <span className="ml-px inline-block h-3 w-px animate-pulse bg-(--s-text) align-middle" />
          </span>
        ) : (
          <span className={cn('truncate', ui.xlight)}>{placeholder}</span>
        )}
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <AnimatePresence initial={false}>
            {values.map((value) => (
              <motion.span
                key={value}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                className="flex"
              >
                <Chip
                  tone={value === NEW_GROUP ? 'info' : 'neutral'}
                  className="font-normal"
                >
                  {value}
                </Chip>
              </motion.span>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
