'use client'

import { AnimatePresence, motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { GitPullIcon, KubernetesAltIcon, PrOpenIcon } from '../consoleIcons'
import { GitHubLogo } from '../integrationLogos'
import {
  actionButton,
  AgentAvatar,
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
 * Product shots for PR automation, self-service and continuous deployment
 * (the content pages). Built on the shot kit; see docs/product-shots.md.
 * Labels follow the console: the PR automation modal ("Create PR", PR queue
 * statuses Open / Merged) and the Deploy service modal (steps Service props,
 * Repository, Helm values, Secrets; fields Connect your repository, Git ref,
 * Git folder). Clusters, repos, services and PR titles are illustrative.
 */

type ShotProps = { theme?: ShotTheme }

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
  chip,
  wrapTitle,
}: {
  icon?: React.ReactNode
  title: string
  sub?: React.ReactNode
  chip?: React.ReactNode
  wrapTitle?: boolean
}) {
  return (
    <div className={cn('flex items-center gap-3 border-b px-4 py-3', ui.line)}>
      {icon}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block font-semibold',
            wrapTitle ? 'leading-snug' : 'truncate'
          )}
        >
          {title}
        </span>
        {sub && (
          <span
            className={cn(
              'flex min-w-0 items-center gap-1.5 text-[12px]',
              ui.xlight
            )}
          >
            {sub}
          </span>
        )}
      </span>
      {chip}
    </div>
  )
}

/** Quiet fake button that can show a done state. */
function FakeButton({
  done,
  doneLabel,
  label,
  icon,
  pressed,
  onClick,
}: {
  done: boolean
  doneLabel: string
  label: string
  icon?: React.ReactNode
  pressed?: boolean
  onClick?: () => void
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={done}
      initial={false}
      animate={{ scale: pressed ? [1, 0.94, 1] : 1 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'inline-flex min-h-8 shrink-0 cursor-pointer items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
        radius.inner,
        done ? cn('cursor-default', doneButton) : actionButton
      )}
    >
      {done ? <Check /> : icon}
      {done ? doneLabel : label}
    </motion.button>
  )
}

/** Card footer: status on the left, an action or next step on the right. */
function Footer({
  icon,
  status,
  strong,
  children,
}: React.PropsWithChildren<{
  icon: React.ReactNode
  status: string
  strong?: boolean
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
      {children}
    </div>
  )
}

function NextStep({ label, pending }: { label: string; pending?: boolean }) {
  return (
    <span
      className={cn(
        'flex shrink-0 items-center gap-1.5 whitespace-nowrap',
        pending ? ui.xlight : 'font-semibold text-(--s-action)'
      )}
    >
      {pending && <Spinner />}
      {label}
      {!pending && <span aria-hidden="true">→</span>}
    </span>
  )
}

/** Read-only form value in an input-like well. */
function FieldValue({
  children,
  mono = true,
  placeholder,
}: React.PropsWithChildren<{ mono?: boolean; placeholder?: boolean }>) {
  return (
    <div
      className={cn(
        'flex min-h-8 min-w-0 items-center gap-2 border px-2.5 text-[11px]',
        radius.inner,
        ui.line,
        'bg-(--s-well)',
        mono && 'font-console-mono',
        placeholder && ui.xlight
      )}
    >
      {children}
    </div>
  )
}

const fadeIn = {
  initial: { opacity: 0, y: -8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.35 },
}

/* ------------------------------------------------------------------------ */

const automationFields = [
  { label: 'Cluster', value: 'prod-us-east' },
  { label: 'Version', value: '1.30' },
]

const NEW_PR = 'Upgrade prod-us-east to Kubernetes 1.30'

const existingPrs = [
  { title: 'Add payments-api to staging', status: 'Open' },
  { title: 'Bump external-dns to v6.31.4', status: 'Merged' },
] as const

const prChip = 'w-[64px] justify-center'

/**
 * Self-service through PR automation: a developer fills in two fields of a
 * platform-team automation, Plural opens the pull request, and it joins the
 * queue of PRs Plural has opened. Replaces the old stack-of-PRs image.
 */
export function PrAutomationShot({ theme = 'light' }: ShotProps) {
  // 0 configured, 1 Create PR pressed, 2 PR opened, 3 in the queue
  const { ref, phase, setPhase } = useLoopPhase(3, { stepMs: 950 })
  const created = phase >= 1
  const opened = phase >= 2

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div className="flex flex-col">
        <Card>
          <CardHeader
            icon={
              <IconTile>
                <GitPullIcon size={14} />
              </IconTile>
            }
            title="Upgrade EKS cluster"
            sub={<span className="truncate">PR automation</span>}
            chip={<Chip>Upgrade</Chip>}
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            {automationFields.map((field) => (
              <div
                key={field.label}
                className="flex items-center gap-3"
              >
                <span
                  className={cn(
                    'w-[42%] shrink-0 truncate text-[12px]',
                    ui.light
                  )}
                >
                  {field.label}
                </span>
                <div className="min-w-0 flex-1">
                  <FieldValue>
                    <span className="truncate">{field.value}</span>
                  </FieldValue>
                </div>
              </div>
            ))}
          </div>
          <Footer
            icon={created ? <Check /> : <GitHubLogo size={13} />}
            status={
              created ? 'PR created in acme/infra' : 'Opens a PR in acme/infra'
            }
            strong={created}
          >
            <FakeButton
              done={created}
              doneLabel="Created"
              label="Create PR"
              icon={<GitHubLogo size={12} />}
              pressed={phase === 1}
              onClick={() => setPhase(1)}
            />
          </Footer>
        </Card>
        <Connector />
        <Card>
          <CardHeader
            title="Pull requests"
            sub={
              <>
                <AgentAvatar size={14} />
                <span className="truncate">Opened by Plural</span>
              </>
            }
          />
          <ul className="m-0 flex list-none flex-col px-4 py-1.5">
            <AnimatePresence initial={false}>
              {opened && (
                <motion.li
                  key="new"
                  {...fadeIn}
                >
                  <PrRow
                    title={NEW_PR}
                    status="Open"
                  />
                </motion.li>
              )}
            </AnimatePresence>
            {existingPrs.map((pr) => (
              <li key={pr.title}>
                <PrRow
                  title={pr.title}
                  status={pr.status}
                />
              </li>
            ))}
          </ul>
          <Footer
            icon={phase >= 3 ? <Check /> : <Spinner />}
            status={
              phase >= 3
                ? 'Checks passed'
                : opened
                  ? 'Running checks'
                  : 'Waiting for a request'
            }
            strong={phase >= 3}
          >
            {phase >= 3 ? (
              <NextStep label="Review" />
            ) : opened ? (
              <NextStep
                label="Checks"
                pending
              />
            ) : null}
          </Footer>
        </Card>
      </div>
    </SnippetStage>
  )
}

function PrRow({
  title,
  status,
}: {
  title: string
  status: 'Open' | 'Merged'
}) {
  return (
    <div
      className={cn(
        'flex items-center gap-2.5 border-b py-2.5 text-[12px]',
        ui.line
      )}
    >
      <span className={cn('flex shrink-0', ui.xlight)}>
        <PrOpenIcon size={13} />
      </span>
      <span className="min-w-0 flex-1 truncate">{title}</span>
      <Chip
        tone={status === 'Open' ? 'success' : 'info'}
        className={prChip}
      >
        {status}
      </Chip>
    </div>
  )
}

/* ------------------------------------------------------------------------ */

const diffLines = [
  { sign: '-', text: 'instance_type = "t2.micro"' },
  { sign: '+', text: 'instance_type = "t2.medium"' },
]

/**
 * Governed changes: Plural opens the fix as a pull request with its plan,
 * and merging stays blocked until a reviewer approves. Your cursor approves
 * it; visitors can click Approve themselves.
 */
export function GovernedPrShot({ theme = 'light' }: ShotProps) {
  // 0 blocked, 1 cursor on Approve, 2 approved, 3 merged
  const APPROVE = 2
  const { ref, phase, setPhase } = useLoopPhase(3, {
    stepMs: 950,
    holdMs: 3000,
  })
  const approved = phase >= APPROVE
  const merged = phase >= 3

  const gates = [
    { label: 'Checks passed', ok: true },
    {
      label: approved ? 'Approved by platform-team' : 'Review required',
      ok: approved,
    },
    {
      label: merged
        ? 'Merged'
        : approved
          ? 'Ready to merge'
          : 'Merging is blocked',
      ok: approved,
    },
  ]

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <PrOpenIcon size={14} />
            </IconTile>
          }
          title="Fix instance type from t2.micro to t2.medium"
          wrapTitle
          sub={
            <>
              <AgentAvatar size={14} />
              <span className="truncate">Opened by Plural</span>
            </>
          }
          chip={
            <Chip
              tone={merged ? 'info' : 'success'}
              className="w-[64px] justify-center"
            >
              {merged ? 'Merged' : 'Open'}
            </Chip>
          }
        />
        <div className="px-4 pt-3">
          <div
            className={cn(
              'font-console-mono overflow-hidden border py-2 text-[11px] leading-[1.7]',
              radius.inner,
              ui.line,
              'bg-(--s-well)'
            )}
          >
            <div
              className={cn(
                'font-console truncate px-3 text-[12px]',
                ui.xlight
              )}
            >
              terraform/prod-us-east/nodes.tf
            </div>
            {diffLines.map((line) => (
              <div
                key={line.sign}
                className={cn(
                  'flex gap-2 truncate px-3',
                  line.sign === '+'
                    ? 'bg-(--s-success-bg) text-(--s-success)'
                    : 'bg-(--s-danger-bg) text-(--s-danger)'
                )}
              >
                <span aria-hidden="true">{line.sign}</span>
                <span className="truncate">{line.text}</span>
              </div>
            ))}
          </div>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 px-4 py-3">
          {gates.map((gate, i) => (
            <li
              key={i}
              className="flex items-center gap-2.5 text-[12px]"
            >
              <span className="flex w-3.5 shrink-0 justify-center">
                {gate.ok ? (
                  <Check />
                ) : (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-(--s-danger)"
                  />
                )}
              </span>
              <span
                className={cn(
                  'truncate',
                  gate.ok ? ui.light : 'font-semibold text-(--s-danger)'
                )}
              >
                {gate.label}
              </span>
            </li>
          ))}
        </ul>
        <Footer
          icon={approved ? <Check /> : <GitHubLogo size={13} />}
          status={
            merged
              ? 'Synced by GitOps'
              : approved
                ? 'Approved by you'
                : 'Needs a reviewer'
          }
          strong={approved}
        >
          <FakeButton
            done={approved}
            doneLabel="Approved"
            label="Approve"
            pressed={phase === APPROVE}
            onClick={() => setPhase(APPROVE)}
          />
        </Footer>
      </Card>
      <Cursor
        at={
          phase >= 1
            ? { left: 'calc(100% - 56px)', top: 'calc(100% - 28px)' }
            : { left: '64%', top: '44%' }
        }
        pressed={phase === APPROVE}
      />
    </SnippetStage>
  )
}

/* ------------------------------------------------------------------------ */

const deploySteps = ['Service props', 'Repository', 'Helm values', 'Secrets']
const CURRENT_STEP = 1

/**
 * Continuous deployment from Git: the Deploy service modal points a service
 * at a repo, ref and folder, and Plural syncs it to the cluster. Replaces the
 * old "Deploy service to cd-demo" image (and fixes its folder, which read
 * "main").
 */
export function DeployServiceShot({ theme = 'light' }: ShotProps) {
  // 0 folder empty, 1 folder set, 2 deploying, 3 healthy
  const { ref, phase, setPhase } = useLoopPhase(3, { stepMs: 1000 })
  const folderSet = phase >= 1
  const deploying = phase >= 2
  const healthy = phase >= 3

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={
            <IconTile>
              <KubernetesAltIcon size={14} />
            </IconTile>
          }
          title="Deploy service to prod-us-east"
          sub={<span className="truncate">payments-api</span>}
        />
        <Stepper />
        <div className="flex flex-col gap-3 px-4 pt-1 pb-3.5">
          <Field label="Connect your repository">
            <FieldValue>
              <GitHubLogo
                size={13}
                className="shrink-0"
              />
              <span className="truncate">git@github.com:acme/infra.git</span>
            </FieldValue>
          </Field>
          <Field
            label="Git ref"
            hint="Branch name, tag name, or commit SHA"
          >
            <FieldValue>main</FieldValue>
          </Field>
          <Field
            label="Git folder"
            hint="Folder within the source tree where manifests are located"
          >
            <FieldValue placeholder={!folderSet}>
              <motion.span
                key={folderSet ? 'set' : 'empty'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="truncate"
              >
                {folderSet ? 'services/payments-api' : 'Select a folder'}
              </motion.span>
            </FieldValue>
          </Field>
        </div>
        <Footer
          icon={
            healthy ? (
              <Check />
            ) : deploying ? (
              <Spinner />
            ) : (
              <GitHubLogo size={13} />
            )
          }
          status={
            healthy
              ? 'Healthy on prod-us-east'
              : deploying
                ? 'Syncing from main'
                : 'Ready to deploy'
          }
          strong={healthy}
        >
          {healthy ? (
            <NextStep label="View service" />
          ) : (
            <FakeButton
              done={deploying}
              doneLabel="Deployed"
              label="Deploy service"
              pressed={phase === 2}
              onClick={() => setPhase(2)}
            />
          )}
        </Footer>
      </Card>
    </SnippetStage>
  )
}

function Field({
  label,
  hint,
  children,
}: React.PropsWithChildren<{ label: string; hint?: string }>) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span className="text-[12px] font-semibold">{label}</span>
      {children}
      {hint && (
        <span className={cn('text-[12px] leading-snug', ui.xlight)}>
          {hint}
        </span>
      )}
    </div>
  )
}

/** Compact console stepper: done steps get a check, the current one fills. */
function Stepper() {
  return (
    <ol
      aria-label={`Step ${CURRENT_STEP + 1} of ${deploySteps.length}: ${deploySteps[CURRENT_STEP]}`}
      className="m-0 flex list-none items-center gap-2 px-4 py-3"
    >
      {deploySteps.map((step, i) => {
        const done = i < CURRENT_STEP
        const current = i === CURRENT_STEP
        return (
          <li
            key={step}
            className={cn(
              'flex items-center gap-2',
              // The current step keeps room for its label; the rest share
              // what's left.
              current ? 'flex-[1_0_auto]' : 'min-w-0 flex-1',
              i === deploySteps.length - 1 && 'flex-none'
            )}
          >
            <span
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold',
                done
                  ? 'border-(--s-success-line) bg-(--s-success-bg)'
                  : current
                    ? 'border-(--s-action-line) bg-(--s-action-bg) text-(--s-action)'
                    : cn('border-(--s-line-strong)', ui.xlight)
              )}
            >
              {done ? <Check className="size-3" /> : i + 1}
            </span>
            {current && (
              <span className="text-[12px] font-semibold whitespace-nowrap">
                {step}
              </span>
            )}
            {i < deploySteps.length - 1 && (
              <span
                aria-hidden="true"
                className="h-px min-w-2 flex-1 bg-(--s-line-strong)"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}
