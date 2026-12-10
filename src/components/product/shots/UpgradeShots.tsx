'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import {
  CheckRoundedIcon,
  CloseIcon,
  KubernetesAltIcon,
  PrOpenIcon,
} from '../consoleIcons'
import { GitHubLogo } from '../integrationLogos'
import {
  actionButton,
  AgentAvatar,
  Card,
  Check,
  Chip,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for Kubernetes upgrades (Upgrade Autopilot and the pages
 * that link to it): the cluster upgrade plan, pre-flight checks across
 * environments, API deprecations, add-on compatibility, recommended add-on
 * versions, the add-on compatibility table, and the platform overview.
 * Labels follow the console's cluster upgrade screen
 * (cd/cluster/upgrade-plan, cd/clusters/*Columns.tsx). Clusters, repos,
 * versions and PR numbers are illustrative. See docs/product-shots.md.
 */

type ShotProps = { theme?: ShotTheme }

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/**
 * Card footer: current status on the left, the next step on the right
 * (spinner while it runs, action color and an arrow once it's ready).
 * Same pattern as StatusRow in AgentFlowPanels.
 */
function StatusRow({
  icon,
  status,
  strong,
  next,
  pending,
}: {
  icon?: React.ReactNode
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
        {icon && <span className="flex shrink-0">{icon}</span>}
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

/** Card header: icon tile, title with an optional console subtitle, aside. */
function CardHeader({
  icon,
  title,
  subtitle,
  aside,
}: {
  icon: React.ReactNode
  title: React.ReactNode
  subtitle?: string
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
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-semibold">{title}</span>
        {subtitle && (
          <span className={cn('truncate text-[12px]', ui.xlight)}>
            {subtitle}
          </span>
        )}
      </span>
      {aside && <span className="ml-auto shrink-0">{aside}</span>}
    </div>
  )
}

/** The checklist glyph the console uses on upgrade-plan sections. */
function ChecklistIcon({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 3.5l1.2 1.2L5.5 2.5M2 8.5l1.2 1.2 2.3-2.2M2.5 13h2" />
      <path d="M8 3.5h6M8 8.5h6M8 13h6" />
    </svg>
  )
}

/** Small warning triangle, warning tone. */
function WarningGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="size-3.5 shrink-0 text-(--s-warning)"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinejoin="round"
    >
      <path d="M8 2 14.5 13.5h-13L8 2Z" />
      <path
        d="M8 6.5v3"
        strokeLinecap="round"
      />
      <circle
        cx="8"
        cy="11.6"
        r="0.5"
        fill="currentColor"
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Upgrade plan                                                        */
/* ------------------------------------------------------------------ */

// The console's upgrade-plan sections, with their own subtitles.
const planSections = [
  {
    title: 'Pre-flight checklist',
    subtitle: 'Ensure your K8s infrastructure is upgrade-ready',
  },
  {
    title: 'Check API deprecations',
    subtitle: 'Ensure all K8s YAML you deploy works on the next version',
  },
  {
    title: 'Check add-on compatibilities',
    subtitle: 'Ensure all third-party add-ons support the next version',
  },
  {
    title: 'Deprecated custom resources',
    subtitle: 'Ensure custom resources use the version the upgrade needs',
  },
]

const PLAN_READY = planSections.length
const PLAN_RUNNING = PLAN_READY + 1
const PLAN_DONE = PLAN_READY + 2

/**
 * Upgrade plan: one cluster's plan, as in the console. Each blocker section
 * clears, then Plural's upgrade agent runs and hands back a plan to review.
 */
export function UpgradePlanShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(PLAN_DONE, { stepMs: 900 })
  const blockers = Math.max(planSections.length - phase, 0)

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<KubernetesAltIcon size={13} />}
            title="Upgrade plan"
            aside={
              blockers > 0 ? (
                <Chip tone="warning">
                  {blockers} {blockers === 1 ? 'blocker' : 'blockers'}
                </Chip>
              ) : (
                <Chip tone="success">No blockers</Chip>
              )
            }
          />
          <div
            className={cn(
              'flex flex-wrap gap-x-6 gap-y-2 border-b px-4 py-3',
              ui.line
            )}
          >
            <Field
              label="Cluster"
              value="prod-eu-west"
            />
            <Field
              label="Current version"
              value="v1.31.4"
              mono
            />
            <Field
              label="Kubernetes changelog"
              value="v1.32"
              mono
              link
            />
          </div>
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {planSections.map((section, i) => {
              const cleared = phase > i
              const checking = phase === i
              return (
                <li
                  key={section.title}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">
                      {section.title}
                    </span>
                    <span className={cn('truncate text-[12px]', ui.xlight)}>
                      {section.subtitle}
                    </span>
                  </span>
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    {cleared ? (
                      <CheckRoundedIcon
                        size={16}
                        className="text-(--s-success)"
                      />
                    ) : checking ? (
                      <Spinner />
                    ) : (
                      <WarningGlyph />
                    )}
                  </span>
                </li>
              )
            })}
          </ul>
          {phase >= PLAN_DONE ? (
            <StatusRow
              icon={<PrOpenIcon size={13} />}
              status="Upgrade plan ready"
              strong
              next="Review upgrade plan"
            />
          ) : phase >= PLAN_RUNNING ? (
            <StatusRow
              icon={<AgentAvatar size={16} />}
              status="Plural is upgrading to 1.32"
              next="Opening PR"
              pending
            />
          ) : phase >= PLAN_READY ? (
            <StatusRow
              icon={<Check />}
              status="Ready to upgrade"
              strong
              next="Attempt upgrade"
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status="Checking upgrade blockers"
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

function Field({
  label,
  value,
  mono,
  link,
}: {
  label: string
  value: string
  mono?: boolean
  link?: boolean
}) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className={cn('truncate text-[11px]', ui.xlight)}>{label}</span>
      <span
        className={cn(
          'truncate',
          mono ? 'font-console-mono text-[12px]' : 'text-[13px]',
          link && 'text-(--s-action) underline underline-offset-2'
        )}
      >
        {value}
      </span>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Pre-flight across environments                                      */
/* ------------------------------------------------------------------ */

const preflightChecks = [
  'kubelet version skew',
  'API deprecations',
  'Add-on compatibility',
  'Custom resources',
]
const preflightEnvs = ['dev', 'staging', 'prod'] as const
// The one issue the sweep finds: custom resources in prod.
const ISSUE = { check: 3, env: 2 }

/**
 * Pre-flight: the same checks sweep dev, staging and prod before the
 * upgrade. One outdated custom resource turns up in prod, before it ships.
 */
export function PreflightShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(preflightEnvs.length, { stepMs: 1000 })
  const done = phase >= preflightEnvs.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<ChecklistIcon />}
            title="Pre-flight checklist"
            subtitle="Ensure your K8s infrastructure is upgrade-ready"
          />
          <div className="grid grid-cols-[minmax(0,1fr)_repeat(3,40px)] items-center gap-y-2.5 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_repeat(3,56px)]">
            <span />
            {preflightEnvs.map((env) => (
              <span
                key={env}
                className={cn(
                  'font-console-mono text-center text-[11px]',
                  ui.xlight
                )}
              >
                {env}
              </span>
            ))}
            {preflightChecks.map((check, row) => (
              <PreflightRow
                key={check}
                check={check}
                row={row}
                phase={phase}
              />
            ))}
          </div>
          {done ? (
            <StatusRow
              icon={<WarningGlyph />}
              status="1 issue caught before prod"
              strong
              next="Review"
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status={`Checking ${preflightEnvs[phase]}`}
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

function PreflightRow({
  check,
  row,
  phase,
}: {
  check: string
  row: number
  phase: number
}) {
  return (
    <>
      <span className={cn('truncate', ui.light)}>{check}</span>
      {preflightEnvs.map((env, col) => {
        const ran = phase > col
        const running = phase === col
        const issue = row === ISSUE.check && col === ISSUE.env
        return (
          <span
            key={env}
            className="flex justify-center"
          >
            {!ran ? (
              running ? (
                <Spinner />
              ) : (
                <span className="size-1.5 rounded-full bg-(--s-line-strong)" />
              )
            ) : issue ? (
              <Chip tone="warning">1</Chip>
            ) : (
              <Check />
            )}
          </span>
        )
      })}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* API deprecations                                                    */
/* ------------------------------------------------------------------ */

const deprecations = [
  {
    api: 'policy/v1beta1.PodDisruptionBudget',
    name: 'payments/payments-api',
    removedIn: 'v1.25',
    fix: 'policy/v1',
  },
  {
    api: 'autoscaling/v2beta2.HorizontalPodAutoscaler',
    name: 'web/storefront',
    removedIn: 'v1.26',
    fix: 'autoscaling/v2',
  },
  {
    api: 'flowcontrol.apiserver.k8s.io/v1beta3.FlowSchema',
    name: 'platform-flows',
    removedIn: 'v1.32',
    fix: 'flowcontrol.apiserver.k8s.io/v1',
  },
]

/**
 * API deprecations: Plural scans the YAML in Git (the console's "Detected
 * by GitOps" tab) and lists each deprecated API with its replacement and a
 * link to fix it in the repo.
 */
export function ApiDeprecationsShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(deprecations.length, { stepMs: 800 })
  const done = phase >= deprecations.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card className="@container">
          <CardHeader
            icon={<ChecklistIcon />}
            title="Check API deprecations"
            aside={
              done ? (
                <WarningGlyph />
              ) : (
                <Chip>
                  <Spinner /> Scanning
                </Chip>
              )
            }
          />
          <div className={cn('flex gap-1 border-b p-1.5', ui.line)}>
            <Tab
              active
              label="GitOps"
              count={Math.min(phase, deprecations.length)}
              warn={phase > 0}
            />
            <Tab
              label="Cloud provider"
              count={0}
            />
          </div>
          <ul className="m-0 flex min-h-[168px] list-none flex-col gap-3 px-4 py-3.5">
            {deprecations.map((dep, i) => (
              <li key={dep.api}>
                <Reveal
                  show={phase > i}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-console-mono truncate text-[11px]">
                      {dep.api}: {dep.name}
                    </span>
                    <span className={cn('truncate text-[12px]', ui.xlight)}>
                      Removed in {dep.removedIn}, use{' '}
                      <span className="font-console-mono text-[11px]">
                        {dep.fix}
                      </span>
                    </span>
                  </span>
                  <span
                    className={cn(
                      'inline-flex h-7 shrink-0 items-center gap-1.5 px-2.5 text-[12px] font-semibold whitespace-nowrap',
                      radius.inner,
                      actionButton
                    )}
                  >
                    <GitHubLogo size={12} />
                    Fix now
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
          {done ? (
            <StatusRow
              icon={<GitHubLogo size={13} />}
              status="3 to fix in acme/infra"
              strong
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status="Scanning acme/infra"
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

/** Console tab, "Detected by GitOps" with a count chip. */
function Tab({
  label,
  count,
  active,
  warn,
}: {
  label: string
  count: number
  active?: boolean
  warn?: boolean
}) {
  return (
    <span
      className={cn(
        'flex min-w-0 flex-1 items-center justify-center gap-1.5 px-2 py-1.5 text-[12px] whitespace-nowrap',
        radius.inner,
        active ? cn(ui.fillTwo, 'font-semibold') : ui.xlight
      )}
    >
      <span className="truncate">
        <span className="hidden @sm:inline">Detected by </span>
        {label}
      </span>
      <Chip tone={warn ? 'warning' : 'neutral'}>{count}</Chip>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Add-on compatibility                                                */
/* ------------------------------------------------------------------ */

const addons = [
  { name: 'cert-manager', version: 'v1.16.2', kube: '1.29 to 1.32' },
  { name: 'external-dns', version: '0.15.0', kube: '1.28 to 1.32' },
  {
    name: 'ingress-nginx',
    version: '1.11.3',
    kube: '1.27 to 1.31',
    blocking: true,
  },
  { name: 'karpenter', version: '1.1.1', kube: '1.25 to 1.32' },
]

const addonColumn = 'w-[92px] justify-center'

/**
 * Add-on compatibility: every add-on on the cluster checked against the
 * next Kubernetes version. One doesn't support it yet and blocks the upgrade.
 */
export function AddonCompatibilityShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(addons.length, { stepMs: 700 })
  const done = phase >= addons.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<ChecklistIcon />}
            title="Check add-on compatibilities"
            subtitle="Against the next version, 1.32"
          />
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {addons.map((addon, i) => {
              const checked = phase > i
              return (
                <li
                  key={addon.name}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-semibold">
                        {addon.name}
                      </span>
                      <span
                        className={cn(
                          'font-console-mono shrink-0 text-[11px]',
                          ui.xlight
                        )}
                      >
                        {addon.version}
                      </span>
                    </span>
                    <span className={cn('truncate text-[12px]', ui.xlight)}>
                      Supports {addon.kube}
                    </span>
                  </span>
                  {!checked ? (
                    <Chip className={addonColumn}>
                      <Spinner /> Checking
                    </Chip>
                  ) : addon.blocking ? (
                    <Chip
                      tone="danger"
                      className={addonColumn}
                    >
                      Blocking
                    </Chip>
                  ) : (
                    <Chip
                      tone="success"
                      className={addonColumn}
                    >
                      Compatible
                    </Chip>
                  )}
                </li>
              )
            })}
          </ul>
          {done ? (
            <StatusRow
              icon={<WarningGlyph />}
              status="1 add-on blocks 1.32"
              strong
              next="See fix"
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status="Checking the compatibility database"
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Recommended add-on upgrades                                         */
/* ------------------------------------------------------------------ */

const recommendations = [
  { name: 'ingress-nginx', type: 'Helm', from: '1.11.3', to: '1.12.1' },
  { name: 'aws-ebs-csi-driver', type: 'EKS', from: 'v1.35.0', to: 'v1.38.1' },
  { name: 'cert-manager', type: 'Helm', from: 'v1.14.4', to: 'v1.16.2' },
]

/**
 * Recommended upgrades: for each blocking add-on, the version that works on
 * the next Kubernetes release. Applying them clears every incompatibility.
 */
export function AddonRecommendationsShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(recommendations.length, {
    stepMs: 900,
  })
  const done = phase >= recommendations.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<ChecklistIcon />}
            title="Recommended upgrades"
            subtitle="Add-on versions that support 1.32"
          />
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {recommendations.map((rec, i) => {
              const resolved = phase > i
              return (
                <li
                  key={rec.name}
                  className="flex items-center gap-3"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-semibold">{rec.name}</span>
                      <span className={cn('shrink-0 text-[12px]', ui.xlight)}>
                        {rec.type}
                      </span>
                    </span>
                    <span className="font-console-mono flex items-center gap-1.5 text-[11px] whitespace-nowrap">
                      <span className={ui.xlight}>{rec.from}</span>
                      <span className={ui.xlight}>→</span>
                      <motion.span
                        initial={false}
                        animate={{ opacity: resolved ? 1 : 0.45 }}
                        transition={{ duration: 0.3 }}
                        className="font-semibold"
                      >
                        {rec.to}
                      </motion.span>
                    </span>
                  </span>
                  {resolved ? (
                    <Chip
                      tone="success"
                      className={addonColumn}
                    >
                      Compatible
                    </Chip>
                  ) : (
                    <Chip
                      tone="danger"
                      className={addonColumn}
                    >
                      Blocking
                    </Chip>
                  )}
                </li>
              )
            })}
          </ul>
          {done ? (
            <StatusRow
              icon={<Check />}
              status="No incompatible add-ons"
              strong
              next="Attempt upgrade"
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status="Applying suggested versions"
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Version selection                                                   */
/* ------------------------------------------------------------------ */

const kubeColumns = ['1.33', '1.32', '1.31', '1.30']
const CURRENT_KUBE = '1.31'
const TARGET_KUBE = '1.32'

const addonVersions = [
  { app: '1.13.0', chart: '4.13.0', kube: ['1.33', '1.32'] },
  { app: '1.12.1', chart: '4.12.1', kube: ['1.32', '1.31', '1.30'] },
  { app: '1.11.3', chart: '4.11.3', kube: ['1.31', '1.30'] },
  { app: '1.10.1', chart: '4.10.1', kube: ['1.30'] },
]
const CURRENT_ROW = 2
const RECOMMENDED_ROW = 1

/**
 * Version selection: the add-on's compatibility table, as in the console.
 * Plural finds the version that runs on both the current and the next
 * Kubernetes release, then opens the PR that pins it.
 */
export function VersionSelectionShot({ theme = 'light' }: ShotProps) {
  // 0 current, 1 target column, 2 recommended row, 3 PR opened
  const { ref, phase } = useLoopPhase(3, { stepMs: 1000 })

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<ChecklistIcon />}
            title="ingress-nginx"
            subtitle="Compatibility table"
            aside={
              <Chip className="font-console-mono font-normal">
                {CURRENT_KUBE} → {TARGET_KUBE}
              </Chip>
            }
          />
          <div className="px-2 py-2.5 sm:px-3">
            <div className="grid grid-cols-[minmax(0,1fr)_repeat(4,40px)] items-center">
              <span className={cn('px-2 py-1.5 text-[11px]', ui.xlight)}>
                Version
              </span>
              {kubeColumns.map((kube) => (
                <span
                  key={kube}
                  className={cn(
                    'font-console-mono py-1.5 text-center text-[11px] transition-colors duration-300',
                    kube === TARGET_KUBE && phase >= 1
                      ? 'font-semibold text-(--s-action)'
                      : kube === CURRENT_KUBE
                        ? 'text-(--s-text)'
                        : ui.xlight
                  )}
                >
                  {kube}
                </span>
              ))}
            </div>
            {addonVersions.map((version, row) => {
              const recommended = row === RECOMMENDED_ROW && phase >= 2
              const current = row === CURRENT_ROW
              return (
                <div
                  key={version.app}
                  className={cn(
                    'grid grid-cols-[minmax(0,1fr)_repeat(4,40px)] items-center border transition-colors duration-300',
                    radius.inner,
                    recommended
                      ? 'border-(--s-action-line) bg-(--s-action-bg)'
                      : current
                        ? cn('border-transparent', ui.fill)
                        : 'border-transparent'
                  )}
                >
                  <span className="flex min-w-0 flex-col px-2 py-1.5">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="font-console-mono truncate text-[12px]">
                        {version.app}
                      </span>
                      {current && (
                        <span
                          className={cn(
                            'hidden truncate text-[11px] sm:inline',
                            ui.xlight
                          )}
                        >
                          Current
                        </span>
                      )}
                      {recommended && (
                        <span className="hidden truncate text-[11px] font-semibold text-(--s-action) sm:inline">
                          Recommended
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        'font-console-mono truncate text-[11px]',
                        ui.xlight
                      )}
                    >
                      {version.chart}
                    </span>
                  </span>
                  {kubeColumns.map((kube) => (
                    <span
                      key={kube}
                      className={cn(
                        'flex h-full items-center justify-center transition-colors duration-300',
                        kube === TARGET_KUBE &&
                          phase >= 1 &&
                          !recommended &&
                          'bg-(--s-action-bg)'
                      )}
                    >
                      {version.kube.includes(kube) ? (
                        <Check />
                      ) : (
                        <CloseIcon
                          size={11}
                          className="text-(--s-faint)"
                        />
                      )}
                    </span>
                  ))}
                </div>
              )
            })}
          </div>
          {phase >= 3 ? (
            <StatusRow
              icon={<PrOpenIcon size={13} />}
              status="PR #212 pins ingress-nginx 1.12.1"
              strong
              next="Review"
            />
          ) : phase >= 2 ? (
            <StatusRow
              icon={<Check />}
              status="1.12.1 runs on 1.31 and 1.32"
              strong
              next="Opening PR"
              pending
            />
          ) : (
            <StatusRow
              icon={<Spinner />}
              status="Finding a version for 1.32"
            />
          )}
        </Card>
      </SnippetStage>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Platform overview                                                   */
/* ------------------------------------------------------------------ */

// Areas use the console's sidebar names; the foundation row is
// illustrative.
const platformLayers = [
  {
    label: 'AI agents',
    dot: 'bg-[#747AF6]',
    areas: ['Workbenches', 'Flows', 'Plural AI'],
  },
  {
    label: 'Operations console',
    dot: 'bg-(--s-info-line)',
    areas: ['Kubernetes', 'Security', 'Cost management', 'Edge'],
  },
  {
    label: 'GitOps engine',
    dot: 'bg-(--s-success-line)',
    areas: ['Continuous deployment', 'Stacks', 'Self service'],
  },
  {
    label: 'Enterprise foundation',
    dot: 'bg-(--s-warning-line)',
    areas: ['SSO and RBAC', 'Audit log', 'Self-hosted'],
  },
]

/**
 * Platform: one console for the whole fleet, from the GitOps engine up to
 * the AI agents. Layers settle in one at a time.
 */
export function PlatformOverviewShot({ theme = 'light' }: ShotProps) {
  const { ref, phase } = useLoopPhase(platformLayers.length, { stepMs: 600 })

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<KubernetesAltIcon size={13} />}
            title="Plural console"
            aside={<Chip>Every cluster</Chip>}
          />
          <div className="flex flex-col">
            {platformLayers.map((layer, i) => (
              <Reveal
                key={layer.label}
                show={phase > i}
                className={cn(
                  'flex flex-col gap-2 px-4 py-3',
                  i > 0 && 'border-t',
                  ui.line
                )}
              >
                <span className="flex items-center gap-2 text-[12px] font-semibold">
                  <span
                    className={cn('size-1.5 shrink-0 rounded-full', layer.dot)}
                  />
                  {layer.label}
                </span>
                <span className="flex flex-wrap gap-1.5">
                  {layer.areas.map((area) => (
                    <Chip
                      key={area}
                      className="font-medium"
                    >
                      {area}
                    </Chip>
                  ))}
                </span>
              </Reveal>
            ))}
          </div>
        </Card>
      </SnippetStage>
    </div>
  )
}
