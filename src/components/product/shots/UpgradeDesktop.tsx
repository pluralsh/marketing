'use client'

import { AnimatePresence, motion } from 'motion/react'
import { type ReactNode, useEffect, useRef } from 'react'

import { cn } from '@/utils/cn'

import {
  AiSparkleOutlineIcon,
  CheckRoundedIcon,
  CloseIcon,
  DropdownArrowIcon,
  KubernetesAltIcon,
  PrOpenIcon,
  ReloadIcon,
} from '../consoleIcons'
import { GitHubLogo } from '../integrationLogos'
import {
  actionButton,
  Chip,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { type DemoStep, ConsoleWindow, useConsoleDemo } from './ConsoleWindow'
import { ClaudeMark, OpenAIMark } from './DevboxesShots'

/*
 * The Upgrade Autopilot hero: a cluster's upgrade plan as it looks in the
 * console (pluralsh/console, cd/cluster/upgrade-plan/ClusterUpgradePlan.tsx),
 * simplified. Cluster selector, the cluster row with the Kubernetes
 * changelog and "Attempt upgrade", recommended add-on upgrades, the upgrade
 * blocker accordions (pre-flight, API deprecations with the GitOps and cloud
 * provider tabs, add-on compatibilities) and deprecated custom resources,
 * plus the upgrade agent's popup and flyover. Visitors can switch clusters,
 * open sections and tabs, fix blockers, read the changelog and run the
 * upgrade. Until they touch it, it plays: fix the API deprecation, fix the
 * blocking add-on, attempt the upgrade, and watch the agent's steps run.
 * See "Full-frame interactive shots" in docs/product-shots.md.
 *
 * Data is illustrative and matches UpgradeShots.tsx (prod-eu-west on
 * v1.31.4, ingress-nginx 1.11.3 → 1.12.1). The 1.32 API removals and EKS
 * insight names are real; clusters, repos and the agent's step names are
 * made up.
 */

type Layout = 'full' | 'mid' | 'narrow'
type Fix = 'open' | 'fixing' | 'fixed'
type Section = 'preflight' | 'deprecations' | 'addons' | 'crs'

type DemoState = {
  cluster: string
  selector: boolean
  open: Record<Section, boolean>
  depTab: 'gitops' | 'cloud'
  addonTab: 'all' | 'eks'
  dep: Fix
  addon: Fix
  popup: boolean
  runtime: 'claude' | 'codex'
  runtimeMenu: boolean
  promptOpen: boolean
  prompt: string
  upgrade: 'none' | 'running' | 'completed'
  stepsDone: number
  flyover: 'none' | 'upgrade' | 'changelog'
  crQuery: string
}

const initial: DemoState = {
  cluster: 'prod-eu-west',
  selector: false,
  open: { preflight: false, deprecations: true, addons: false, crs: false },
  depTab: 'gitops',
  addonTab: 'all',
  dep: 'open',
  addon: 'open',
  popup: false,
  runtime: 'claude',
  runtimeMenu: false,
  promptOpen: false,
  prompt: '',
  upgrade: 'none',
  stepsDone: 0,
  flyover: 'none',
  crQuery: '',
}

const startUpgrade = (s: DemoState): DemoState => ({
  ...s,
  popup: false,
  runtimeMenu: false,
  upgrade: 'running',
  stepsDone: 0,
  flyover: 'upgrade',
})

const script: DemoStep<DemoState>[] = [
  { ms: 2400 },
  { ms: 900, target: 'fix-dep' },
  {
    ms: 2300,
    target: 'fix-dep',
    press: true,
    apply: (s) => ({ ...s, dep: 'fixing' }),
  },
  { ms: 900, target: 'fix-addon' },
  {
    ms: 2300,
    target: 'fix-addon',
    press: true,
    apply: (s) => ({ ...s, addon: 'fixing' }),
  },
  { ms: 900, target: 'attempt' },
  {
    ms: 1400,
    target: 'attempt',
    press: true,
    apply: (s) => ({ ...s, popup: true }),
  },
  { ms: 900, target: 'start' },
  { ms: 400, target: 'start', press: true },
  { ms: 8400, target: 'run-status', apply: startUpgrade },
]

/* ── Data ────────────────────────────────────────────────────────────── */

const clusters = [
  { name: 'prod-eu-west', version: 'v1.31.4' },
  { name: 'staging-eu-west', version: 'v1.31.4' },
  { name: 'dev-us-east', version: 'v1.31.2' },
]
const NEXT = 'v1.32'

const deprecation = {
  api: 'flowcontrol.apiserver.k8s.io/v1beta3.FlowSchema',
  name: 'platform/api-priority',
  removedIn: 'v1.32',
  fix: 'flowcontrol.apiserver.k8s.io/v1.FlowSchema',
}

const insights = (fixed: boolean) => [
  {
    name: 'Deprecated APIs removed in Kubernetes v1.32',
    status: fixed ? 'Passing' : 'Warning',
  },
  { name: 'Kubelet version skew', status: 'Passing' },
  { name: 'EKS add-on version compatibility', status: 'Passing' },
  { name: 'Cluster health issues', status: 'Passing' },
]

const addons = (fixed: boolean) => [
  {
    name: 'cert-manager',
    version: 'v1.16.2',
    chart: 'v1.16.2',
    kube: '1.29, 1.30, 1.31, 1.32',
  },
  {
    name: 'external-dns',
    version: '0.15.0',
    chart: '1.15.0',
    kube: '1.28, 1.29, 1.30, 1.31, 1.32',
  },
  fixed
    ? {
        name: 'ingress-nginx',
        version: '1.12.1',
        chart: '4.12.1',
        kube: '1.30, 1.31, 1.32',
      }
    : {
        name: 'ingress-nginx',
        version: '1.11.3',
        chart: '4.11.3',
        kube: '1.27, 1.28, 1.29, 1.30, 1.31',
        blocking: true,
      },
  {
    name: 'karpenter',
    version: '1.1.1',
    chart: '1.1.1',
    kube: '1.25, 1.26, 1.27, 1.28, 1.29, 1.30, 1.31, 1.32',
  },
]

const eksAddons = [
  { name: 'vpc-cni', version: 'v1.19.2-eksbuild.1', kube: '1.28 to 1.32' },
  { name: 'coredns', version: 'v1.11.4-eksbuild.2', kube: '1.29 to 1.32' },
  {
    name: 'aws-ebs-csi-driver',
    version: 'v1.38.1-eksbuild.1',
    kube: '1.27 to 1.32',
  },
]

const deprecatedCRs = [
  {
    name: 'default',
    group: 'karpenter.sh',
    kind: 'NodePool',
    namespace: '',
    version: 'v1beta1',
    next: 'v1',
  },
  {
    name: 'default',
    group: 'karpenter.k8s.aws',
    kind: 'EC2NodeClass',
    namespace: '',
    version: 'v1beta1',
    next: 'v1',
  },
]

const runSteps = (cluster: string) => [
  {
    name: 'Upgrade control plane',
    prompt: `Set the EKS version of ${cluster} to 1.32 in Terraform`,
    pr: true,
  },
  {
    name: 'Upgrade node groups',
    prompt: 'Roll the general and spot node groups onto the 1.32 AMI',
    pr: true,
  },
  {
    name: 'Check add-on health',
    prompt: 'Confirm every add-on is healthy on 1.32',
    pr: false,
  },
]
const STEP_COUNT = 3

const changelog = [
  {
    title: 'Removals',
    items: [
      'The flowcontrol.apiserver.k8s.io/v1beta3 API is removed. Migrate FlowSchema and PriorityLevelConfiguration to v1.',
    ],
  },
  {
    title: 'Features',
    items: [
      'Custom resource field selectors are generally available.',
      'The memory manager is generally available.',
      'Anonymous auth can be limited to chosen endpoints.',
    ],
  },
]

/* ── The window ──────────────────────────────────────────────────────── */

export function UpgradeDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const { s, setS, act, step, auto, width } = demo
  const scrollRef = useRef<HTMLDivElement>(null)

  const layout: Layout = width >= 960 ? 'full' : width >= 640 ? 'mid' : 'narrow'
  const cluster = clusters.find((c) => c.name === s.cluster) ?? clusters[0]

  // A fix lands a moment after it starts (the PR merges and the plan rescans).
  useEffect(() => {
    if (s.dep !== 'fixing') return
    const t = setTimeout(() => setS((p) => ({ ...p, dep: 'fixed' })), 1300)
    return () => clearTimeout(t)
  }, [s.dep, setS])

  useEffect(() => {
    if (s.addon !== 'fixing') return
    const t = setTimeout(() => setS((p) => ({ ...p, addon: 'fixed' })), 1300)
    return () => clearTimeout(t)
  }, [s.addon, setS])

  // The upgrade agent works through its steps one at a time.
  useEffect(() => {
    if (s.upgrade !== 'running') return
    const t = setTimeout(
      () =>
        setS((p) =>
          p.upgrade !== 'running'
            ? p
            : p.stepsDone + 1 >= STEP_COUNT
              ? { ...p, stepsDone: STEP_COUNT, upgrade: 'completed' }
              : { ...p, stepsDone: p.stepsDone + 1 }
        ),
      1500
    )
    return () => clearTimeout(t)
  }, [s.upgrade, s.stepsDone, setS])

  // Bring the next step's target into view before the cursor goes there.
  useEffect(() => {
    if (!auto) return
    const next = script[step + 1]?.target
    const box = scrollRef.current
    const el = next && box?.querySelector(`[data-demo="${next}"]`)
    if (!box || !el) return
    // Scroll only the panel, never the page around the window.
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    if (r.top < b.top + 12)
      box.scrollBy({ top: r.top - b.top - 24, behavior: 'smooth' })
    else if (r.bottom > b.bottom - 12)
      box.scrollBy({ top: r.bottom - b.bottom + 24, behavior: 'smooth' })
  }, [auto, step, s])

  const blockers = (s.dep === 'fixed' ? 0 : 1) + (s.addon === 'fixed' ? 0 : 1)

  const selector = (
    <ClusterSelect
      s={s}
      compact={layout === 'narrow'}
      onToggle={() => act((p) => ({ ...p, selector: !p.selector }))}
      onPick={(name) =>
        act((p) =>
          name === p.cluster
            ? { ...p, selector: false }
            : { ...initial, cluster: name }
        )
      }
    />
  )

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      className={className}
      label="Interactive cluster upgrade plan demo"
      section="cd"
      crumbs={['cd', 'clusters', s.cluster, 'upgrade plan']}
      actions={layout === 'narrow' ? undefined : selector}
      height={600}
    >
      <div className="relative flex min-w-0 flex-1">
        <div
          ref={scrollRef}
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto',
            layout === 'narrow' ? 'p-3' : 'p-5'
          )}
        >
          {layout === 'narrow' && selector}
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[14px] font-semibold">
              Recommended upgrades
            </span>
            <span className={cn('text-[12px]', ui.xlight)}>
              Add-ons currently blocking cluster upgrade will be listed here
            </span>
          </div>

          <ClusterRow
            s={s}
            layout={layout}
            version={cluster.version}
            onChangelog={() => act((p) => ({ ...p, flyover: 'changelog' }))}
            onAttempt={() =>
              act((p) =>
                p.upgrade === 'none'
                  ? { ...p, popup: !p.popup }
                  : { ...p, flyover: 'upgrade' }
              )
            }
            onClosePopup={() =>
              act((p) => ({ ...p, popup: false, runtimeMenu: false }))
            }
            onRuntimeMenu={() =>
              act((p) => ({ ...p, runtimeMenu: !p.runtimeMenu }))
            }
            onRuntime={(runtime) =>
              act((p) => ({ ...p, runtime, runtimeMenu: false }))
            }
            onPromptToggle={() =>
              act((p) => ({ ...p, promptOpen: !p.promptOpen }))
            }
            onPrompt={(prompt) => act((p) => ({ ...p, prompt }))}
            onStart={() => act(startUpgrade)}
          />

          <AnimatePresence initial={false}>
            {s.addon !== 'fixed' && (
              <motion.div
                key="recommended"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="shrink-0 overflow-hidden"
              >
                <RecommendedTable
                  s={s}
                  layout={layout}
                  onFix={() => act((p) => ({ ...p, addon: 'fixing' }))}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <span className="shrink-0 font-semibold">
            Upgrade blockers ({blockers})
          </span>
          <div className="flex shrink-0 flex-col gap-2.5">
            <Accordion
              title="Pre-flight checklist"
              subtitle="Ensure your K8s infrastructure is upgrade-ready"
              checked
              open={s.open.preflight}
              onToggle={() => act(toggle('preflight'))}
            >
              <Table
                layout={layout}
                rows={[
                  {
                    name: 'kubelet version skew',
                    description:
                      'Kubernetes requires only 1 minor version of drift between the kubelet and control plane.',
                  },
                ]}
                rowKey={(r) => r.name}
                cols={[
                  {
                    id: 'name',
                    header: 'Name',
                    width: layout === 'narrow' ? 'minmax(0,1fr)' : '180px',
                    cell: (r) => (
                      <Stacked
                        first={r.name}
                        second={layout === 'narrow' ? r.description : undefined}
                        wrap
                      />
                    ),
                  },
                  {
                    id: 'description',
                    header: 'Description',
                    width: 'minmax(0,1fr)',
                    min: 'mid',
                    cell: (r) => (
                      <span className={cn('text-[12px]', ui.light)}>
                        {r.description}
                      </span>
                    ),
                  },
                  {
                    id: 'check',
                    header: '',
                    width: '88px',
                    cell: () => (
                      <Chip tone="success">
                        <CheckRoundedIcon size={11} />
                        Complete
                      </Chip>
                    ),
                  },
                ]}
              />
            </Accordion>

            <Accordion
              title="Check API deprecations"
              subtitle="Ensure that all K8s YAML you're deploying is conformant with the next K8s version"
              checked={s.dep === 'fixed'}
              open={s.open.deprecations}
              onToggle={() => act(toggle('deprecations'))}
            >
              <Tabs
                value={s.depTab}
                onChange={(depTab) => act((p) => ({ ...p, depTab }))}
                tabs={[
                  {
                    id: 'gitops',
                    label:
                      layout === 'narrow' ? 'GitOps' : 'Detected by GitOps',
                    count: s.dep === 'fixed' ? 0 : 1,
                    warn: s.dep !== 'fixed',
                  },
                  {
                    id: 'cloud',
                    label:
                      layout === 'narrow'
                        ? 'Cloud'
                        : 'Detected by Cloud Provider',
                    count: 4,
                    warn: s.dep !== 'fixed',
                  },
                ]}
              />
              {s.depTab === 'gitops' ? (
                s.dep === 'fixed' ? (
                  <ConfettiEmptyState description="No services with API deprecations discovered!" />
                ) : (
                  <DeprecationsTable
                    s={s}
                    layout={layout}
                    onFix={() => act((p) => ({ ...p, dep: 'fixing' }))}
                  />
                )
              ) : (
                <Table
                  layout={layout}
                  rows={insights(s.dep === 'fixed')}
                  rowKey={(r) => r.name}
                  cols={[
                    {
                      id: 'name',
                      header: 'Name',
                      width: 'minmax(0,1fr)',
                      cell: (r) => <span className="truncate">{r.name}</span>,
                    },
                    {
                      id: 'status',
                      header: 'Insight status',
                      width: '96px',
                      cell: (r) => (
                        <Chip
                          tone={r.status === 'Passing' ? 'success' : 'warning'}
                          className="w-[72px] justify-center"
                        >
                          {r.status}
                        </Chip>
                      ),
                    },
                    {
                      id: 'version',
                      header: 'Version',
                      width: '56px',
                      min: 'mid',
                      cell: () => (
                        <span className="font-console-mono text-[11px]">
                          1.32
                        </span>
                      ),
                    },
                    {
                      id: 'refresh',
                      header: 'Last refresh',
                      width: '90px',
                      min: 'full',
                      cell: () => (
                        <span className={cn('text-[12px]', ui.light)}>
                          12 min ago
                        </span>
                      ),
                    },
                  ]}
                />
              )}
            </Accordion>

            <Accordion
              title="Check add-on compatibilities"
              subtitle="Ensure all known third-party add-ons are supported on the next K8s version"
              checked={s.addon === 'fixed'}
              open={s.open.addons}
              onToggle={() => act(toggle('addons'))}
            >
              <Tabs
                value={s.addonTab}
                onChange={(addonTab) => act((p) => ({ ...p, addonTab }))}
                tabs={[
                  { id: 'all', label: 'All add-ons' },
                  { id: 'eks', label: 'EKS add-ons' },
                ]}
              />
              {s.addonTab === 'all' ? (
                <Table
                  layout={layout}
                  rows={addons(s.addon === 'fixed')}
                  rowKey={(r) => r.name}
                  cols={[
                    {
                      id: 'name',
                      header: 'Name',
                      width: 'minmax(0,1fr)',
                      cell: (r) => (
                        <Stacked
                          first={r.name}
                          second={layout === 'narrow' ? r.version : undefined}
                          mono
                        />
                      ),
                    },
                    {
                      id: 'version',
                      header: 'Version',
                      width: '72px',
                      min: 'mid',
                      cell: (r) => <Mono>{r.version}</Mono>,
                    },
                    {
                      id: 'chart',
                      header: 'Chart version',
                      width: '96px',
                      min: 'full',
                      cell: (r) => <Mono>{r.chart}</Mono>,
                    },
                    {
                      id: 'kube',
                      header: 'Compatible k8s versions',
                      width: 'minmax(0,1.3fr)',
                      min: 'mid',
                      cell: (r) => (
                        <span className={cn('truncate text-[12px]', ui.light)}>
                          {r.kube}
                        </span>
                      ),
                    },
                    {
                      id: 'blocking',
                      header: 'Blocks upgrade',
                      width: '104px',
                      cell: (r) =>
                        'blocking' in r && r.blocking ? (
                          <Chip tone="danger">
                            <BlockedIcon />
                            Blocking
                          </Chip>
                        ) : null,
                    },
                  ]}
                />
              ) : (
                <Table
                  layout={layout}
                  rows={eksAddons}
                  rowKey={(r) => r.name}
                  cols={[
                    {
                      id: 'name',
                      header: 'Name',
                      width: 'minmax(0,1fr)',
                      cell: (r) => (
                        <Stacked
                          first={r.name}
                          second={layout === 'narrow' ? r.version : undefined}
                          mono
                        />
                      ),
                    },
                    {
                      id: 'version',
                      header: 'Version',
                      width: '150px',
                      min: 'mid',
                      cell: (r) => <Mono>{r.version}</Mono>,
                    },
                    {
                      id: 'kube',
                      header: 'Compatible k8s versions',
                      width: 'minmax(0,1fr)',
                      cell: (r) => (
                        <span className={cn('truncate text-[12px]', ui.light)}>
                          {r.kube}
                        </span>
                      ),
                    },
                  ]}
                />
              )}
            </Accordion>
          </div>

          <span className="shrink-0 font-semibold">
            Warnings ({deprecatedCRs.length})
          </span>
          <div className="shrink-0">
            <Accordion
              title="Deprecated custom resources"
              subtitle="Ensure all custom resources are updated to the version required for upgrade"
              checked={false}
              open={s.open.crs}
              onToggle={() => act(toggle('crs'))}
            >
              <CustomResources
                s={s}
                layout={layout}
                onQuery={(crQuery) => act((p) => ({ ...p, crQuery }))}
              />
            </Accordion>
          </div>
        </div>

        <AnimatePresence>
          {s.flyover !== 'none' && (
            <Flyover
              key={s.flyover}
              layout={layout}
              title={
                s.flyover === 'upgrade'
                  ? `${s.cluster} upgrade plan`
                  : `Kubernetes changelog ${NEXT}`
              }
              onClose={() => act((p) => ({ ...p, flyover: 'none' }))}
            >
              {s.flyover === 'upgrade' ? (
                <UpgradeRun
                  s={s}
                  layout={layout}
                  onRetry={() => act(startUpgrade)}
                />
              ) : (
                <Changelog
                  s={s}
                  version={cluster.version}
                />
              )}
            </Flyover>
          )}
        </AnimatePresence>
      </div>
    </ConsoleWindow>
  )
}

const toggle = (key: Section) => (p: DemoState) => ({
  ...p,
  open: { ...p.open, [key]: !p.open[key] },
})

/* ── Small pieces ────────────────────────────────────────────────────── */

const button =
  'inline-flex h-7 shrink-0 items-center gap-1.5 px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors'
const secondaryButton = cn('border bg-(--s-fill) hover:bg-(--s-fill2)', ui.line)

function Mono({ children }: { children: ReactNode }) {
  return (
    <span className="font-console-mono truncate text-[11px]">{children}</span>
  )
}

/** The console's StackedText: a label above a value, or a value above a note. */
function Stacked({
  first,
  second,
  label,
  mono,
  wrap,
}: {
  first: ReactNode
  second?: ReactNode
  label?: boolean
  mono?: boolean
  wrap?: boolean
}) {
  return (
    <span className="flex min-w-0 flex-col gap-px">
      <span
        className={cn(
          wrap ? 'break-words' : 'truncate',
          label && cn('text-[11px]', ui.xlight)
        )}
      >
        {first}
      </span>
      {second && (
        <span
          className={cn(
            wrap ? 'break-words' : 'truncate',
            label
              ? 'text-[13px]'
              : cn(
                  'text-[12px]',
                  ui.xlight,
                  mono && 'font-console-mono text-[11px]'
                )
          )}
        >
          {second}
        </span>
      )}
    </span>
  )
}

function WarningIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      aria-label="Needs attention"
      className="shrink-0 text-(--s-warning)"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path d="M8 1.8 14.6 13.6H1.4L8 1.8Z" />
      <path
        d="M8 6.3v3.4"
        strokeLinecap="round"
      />
      <circle
        cx="8"
        cy="11.6"
        r="0.55"
        fill="currentColor"
      />
    </svg>
  )
}

function BlockedIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={10}
      height={10}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle
        cx="8"
        cy="8"
        r="6.2"
      />
      <path d="M3.6 12.4 12.4 3.6" />
    </svg>
  )
}

function CircleDashIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width={18}
      height={18}
      aria-label="Not merged yet"
      className={cn('shrink-0', ui.xlight)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="3 2.6"
    >
      <circle
        cx="10"
        cy="10"
        r="8"
      />
    </svg>
  )
}

function ConfettiEmptyState({ description }: { description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-2 px-4 py-5 text-center"
    >
      <svg
        viewBox="0 0 24 24"
        width={24}
        height={24}
        aria-hidden="true"
        className="text-(--s-success)"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 20 8.5 8.5l7 7L4 20Z" />
        <path d="M13 4.5c.6 1 .6 2-.2 3M18 6l1-1M19.5 10.5c-1-.4-2-.3-2.8.4M15 3l.4 1.2M21 14l-1.2-.3" />
      </svg>
      <span className="text-[13px]">{description}</span>
    </motion.div>
  )
}

/* ── Table ───────────────────────────────────────────────────────────── */

const layoutRank: Record<Layout, number> = { narrow: 0, mid: 1, full: 2 }

type Col<T> = {
  id: string
  header: ReactNode
  width: string
  /** Narrowest layout that shows the column. */
  min?: Layout
  cell: (row: T) => ReactNode
}

function Table<T>({
  layout,
  rows,
  cols,
  rowKey,
  hideHeader,
}: {
  layout: Layout
  rows: T[]
  cols: Col<T>[]
  rowKey: (row: T) => string
  hideHeader?: boolean
}) {
  const visible = cols.filter(
    (c) => layoutRank[layout] >= layoutRank[c.min ?? 'narrow']
  )
  const template = visible.map((c) => c.width).join(' ')
  const rowClass = 'grid items-center gap-3 px-3'
  return (
    <div
      role="table"
      className="min-w-0"
    >
      {!hideHeader && (
        <div
          role="row"
          style={{ gridTemplateColumns: template }}
          className={cn(rowClass, 'py-2 text-[12px]', ui.xlight, ui.fill)}
        >
          {visible.map((c) => (
            <span
              key={c.id}
              role="columnheader"
              className="truncate"
            >
              {c.header}
            </span>
          ))}
        </div>
      )}
      {rows.map((row, i) => (
        <div
          key={rowKey(row)}
          role="row"
          style={{ gridTemplateColumns: template }}
          className={cn(
            rowClass,
            'min-h-11 py-2',
            ui.line,
            (i > 0 || !hideHeader) && 'border-t'
          )}
        >
          {visible.map((c) => (
            <span
              key={c.id}
              role="cell"
              className="flex min-w-0 items-center"
            >
              {c.cell(row)}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

/* ── Accordion and tabs ──────────────────────────────────────────────── */

function Accordion({
  title,
  subtitle,
  checked,
  open,
  onToggle,
  children,
}: {
  title: string
  subtitle: string
  checked: boolean
  open: boolean
  onToggle: () => void
  children: ReactNode
}) {
  return (
    <div
      className={cn('overflow-hidden border', radius.card, ui.line, ui.fill)}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
      >
        <DropdownArrowIcon
          size={10}
          className={cn(
            'shrink-0 transition-transform',
            ui.xlight,
            !open && '-rotate-90'
          )}
        />
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="truncate font-semibold">{title}</span>
          <span className={cn('truncate text-[12px]', ui.light)}>
            {subtitle}
          </span>
        </span>
        <AnimatePresence
          mode="wait"
          initial={false}
        >
          <motion.span
            key={checked ? 'ok' : 'warn'}
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2 }}
            className="flex shrink-0"
          >
            {checked ? (
              <CheckRoundedIcon
                size={17}
                className="text-(--s-success)"
              />
            ) : (
              <WarningIcon size={17} />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className={cn('border-t bg-(--s-card)', ui.line)}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Tabs<K extends string>({
  value,
  onChange,
  tabs,
}: {
  value: K
  onChange: (k: K) => void
  tabs: { id: K; label: string; count?: number; warn?: boolean }[]
}) {
  return (
    <div
      role="tablist"
      className={cn('flex border-b', ui.line)}
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            '-mb-px flex min-w-0 flex-1 items-center justify-center gap-1.5 border-b-2 px-2 py-2 text-[12px] whitespace-nowrap transition-colors',
            value === t.id
              ? 'border-(--s-action) font-semibold text-(--s-text)'
              : cn('border-transparent hover:text-(--s-text)', ui.xlight)
          )}
        >
          {t.warn && <WarningIcon size={13} />}
          <span className="truncate">{t.label}</span>
          {t.count !== undefined && (
            <Chip tone={t.warn ? 'warning' : 'neutral'}>{t.count}</Chip>
          )}
        </button>
      ))}
    </div>
  )
}

/* ── Cluster selector and cluster row ────────────────────────────────── */

function ClusterSelect({
  s,
  compact,
  onToggle,
  onPick,
}: {
  s: DemoState
  compact: boolean
  onToggle: () => void
  onPick: (name: string) => void
}) {
  return (
    <div className={cn('relative shrink-0', compact ? 'w-full' : 'w-[220px]')}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={s.selector}
        onClick={onToggle}
        className={cn(
          'flex h-7 w-full items-center gap-2 border px-2.5 text-left text-[12px]',
          radius.inner,
          ui.line,
          ui.fill
        )}
      >
        <KubernetesAltIcon
          size={13}
          className={ui.light}
        />
        <span className="min-w-0 flex-1 truncate">{s.cluster}</span>
        <DropdownArrowIcon
          size={10}
          className={ui.xlight}
        />
      </button>
      <AnimatePresence>
        {s.selector && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute top-full right-0 left-0 z-30 m-0 mt-1 flex list-none flex-col border p-1 shadow-(--s-glow)',
              radius.inner,
              ui.card
            )}
          >
            {clusters.map((c) => (
              <li key={c.name}>
                <button
                  type="button"
                  role="option"
                  aria-selected={c.name === s.cluster}
                  onClick={() => onPick(c.name)}
                  className={cn(
                    'flex w-full items-center gap-2 px-2 py-1.5 text-left text-[12px] hover:bg-(--s-fill2)',
                    radius.inner,
                    c.name === s.cluster && ui.fill
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span
                    className={cn(
                      'font-console-mono shrink-0 text-[11px]',
                      ui.xlight
                    )}
                  >
                    {c.version}
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}

function ClusterRow({
  s,
  layout,
  version,
  onChangelog,
  onAttempt,
  onClosePopup,
  onRuntimeMenu,
  onRuntime,
  onPromptToggle,
  onPrompt,
  onStart,
}: {
  s: DemoState
  layout: Layout
  version: string
  onChangelog: () => void
  onAttempt: () => void
  onClosePopup: () => void
  onRuntimeMenu: () => void
  onRuntime: (r: DemoState['runtime']) => void
  onPromptToggle: () => void
  onPrompt: (v: string) => void
  onStart: () => void
}) {
  const narrow = layout === 'narrow'
  return (
    <div className="relative shrink-0">
      <div
        className={cn(
          'grid items-center gap-x-6 gap-y-3 border px-4 py-3',
          radius.card,
          ui.line,
          ui.fill,
          narrow
            ? 'grid-cols-2'
            : 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]'
        )}
      >
        <Stacked
          label
          first="Cluster"
          second={s.cluster}
        />
        <Stacked
          label
          first="Current version"
          second={version}
        />
        <Stacked
          label
          first="Kubernetes changelog"
          second={
            <button
              type="button"
              onClick={onChangelog}
              className="text-(--s-action) underline underline-offset-2"
            >
              {NEXT}
            </button>
          }
        />
        <span
          className={cn(
            'flex',
            narrow ? 'col-span-2 justify-start' : 'justify-end'
          )}
        >
          <UpgradeAction
            s={s}
            onClick={onAttempt}
          />
        </span>
      </div>
      <AnimatePresence>
        {s.popup && (
          <UpgradePopup
            s={s}
            onClose={onClosePopup}
            onRuntimeMenu={onRuntimeMenu}
            onRuntime={onRuntime}
            onPromptToggle={onPromptToggle}
            onPrompt={onPrompt}
            onStart={onStart}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/** ClusterUpgradeAgentButton: attempt, view progress, or review the plan. */
function UpgradeAction({ s, onClick }: { s: DemoState; onClick: () => void }) {
  if (s.upgrade === 'completed')
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(
          'inline-flex h-7 shrink-0 items-center gap-1.5 border px-2.5 text-[12px] font-semibold whitespace-nowrap hover:bg-(--s-fill2)',
          radius.chip,
          'border-(--s-line-strong) bg-(--s-fill2)'
        )}
      >
        <PrOpenIcon size={13} />
        Review upgrade plan
      </button>
    )
  if (s.upgrade === 'running')
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(button, radius.inner, secondaryButton)}
      >
        <Spinner />
        View upgrade progress
      </button>
    )
  return (
    <button
      type="button"
      data-demo="attempt"
      aria-expanded={s.popup}
      onClick={onClick}
      className={cn(button, radius.inner, actionButton)}
    >
      <AiSparkleOutlineIcon size={13} />
      Attempt upgrade
    </button>
  )
}

const runtimes = {
  claude: { name: 'Claude Code', Mark: ClaudeMark },
  codex: { name: 'Codex', Mark: OpenAIMark },
}

function UpgradePopup({
  s,
  onClose,
  onRuntimeMenu,
  onRuntime,
  onPromptToggle,
  onPrompt,
  onStart,
}: {
  s: DemoState
  onClose: () => void
  onRuntimeMenu: () => void
  onRuntime: (r: DemoState['runtime']) => void
  onPromptToggle: () => void
  onPrompt: (v: string) => void
  onStart: () => void
}) {
  const Runtime = runtimes[s.runtime]
  return (
    <motion.div
      role="dialog"
      aria-label="Cluster upgrade"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'absolute top-full right-0 z-20 mt-2 flex w-[min(400px,100%)] flex-col gap-4 border p-4 shadow-(--s-glow)',
        radius.card,
        ui.line,
        'bg-(--s-fill)'
      )}
    >
      <div className="flex items-center gap-2">
        <AiSparkleOutlineIcon
          size={14}
          className={ui.light}
        />
        <span className={cn('flex-1', ui.light)}>Cluster upgrade</span>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={cn(
            'flex size-6 items-center justify-center hover:bg-(--s-fill2)',
            radius.inner,
            ui.light
          )}
        >
          <CloseIcon size={12} />
        </button>
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="flex items-center justify-between gap-2 text-[12px]">
          <span className="font-semibold">Select a runtime</span>
          <span className="text-(--s-action)">Runtime settings</span>
        </span>
        <div className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={s.runtimeMenu}
            onClick={onRuntimeMenu}
            className={cn(
              'flex h-8 w-full items-center gap-2 border px-2.5 text-left text-[12px]',
              radius.inner,
              ui.line,
              ui.fillTwo
            )}
          >
            <Runtime.Mark size={13} />
            <span className="min-w-0 flex-1 truncate">{Runtime.name}</span>
            <DropdownArrowIcon
              size={10}
              className={ui.xlight}
            />
          </button>
          {s.runtimeMenu && (
            <ul
              role="listbox"
              className={cn(
                'absolute top-full right-0 left-0 z-10 m-0 mt-1 flex list-none flex-col border p-1 shadow-(--s-glow)',
                radius.inner,
                ui.card
              )}
            >
              {(Object.keys(runtimes) as DemoState['runtime'][]).map((id) => {
                const R = runtimes[id]
                return (
                  <li key={id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={s.runtime === id}
                      onClick={() => onRuntime(id)}
                      className={cn(
                        'flex w-full items-center gap-2 px-2 py-1.5 text-left text-[12px] hover:bg-(--s-fill2)',
                        radius.inner
                      )}
                    >
                      <R.Mark size={12} />
                      {R.name}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          aria-expanded={s.promptOpen}
          onClick={onPromptToggle}
          className="flex items-center gap-2 text-left text-[12px] font-semibold"
        >
          <DropdownArrowIcon
            size={10}
            className={cn(
              'transition-transform',
              ui.xlight,
              !s.promptOpen && '-rotate-90'
            )}
          />
          Customize agent prompt
        </button>
        {s.promptOpen && (
          <textarea
            value={s.prompt}
            onChange={(e) => onPrompt(e.target.value)}
            rows={3}
            placeholder="Enter a custom prompt for the AI agent (useful for handling legacy setups that Plural doesn't natively know about)"
            className={cn(
              'w-full resize-none border bg-(--s-card) px-2.5 py-2 text-[12px] outline-none placeholder:text-(--s-faint) focus:border-(--s-action-line)',
              radius.inner,
              ui.line
            )}
          />
        )}
      </div>
      <button
        type="button"
        data-demo="start"
        onClick={onStart}
        className={cn(button, radius.inner, actionButton, 'self-end')}
      >
        Attempt upgrade
      </button>
    </motion.div>
  )
}

/* ── Recommended upgrades and deprecations ───────────────────────────── */

function FixButton({
  state,
  demo,
  onFix,
}: {
  state: Fix
  demo: string
  onFix: () => void
}) {
  return state === 'fixing' ? (
    <Chip>
      <Spinner /> Fixing
    </Chip>
  ) : (
    <button
      type="button"
      data-demo={demo}
      onClick={onFix}
      className={cn(button, radius.inner, secondaryButton)}
    >
      <GitHubLogo size={12} />
      Fix now
    </button>
  )
}

function RecommendedTable({
  s,
  layout,
  onFix,
}: {
  s: DemoState
  layout: Layout
  onFix: () => void
}) {
  return (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      <Table
        layout={layout}
        rows={[
          {
            name: 'ingress-nginx',
            type: 'Helm',
            from: '1.11.3',
            fromChart: '4.11.3',
            to: '1.12.1',
            toChart: '4.12.1',
          },
        ]}
        rowKey={(r) => r.name}
        cols={[
          {
            id: 'addon',
            header: 'Add-on',
            width: 'minmax(0,1fr)',
            cell: (r) => (
              <Stacked
                first={r.name}
                second={layout === 'narrow' ? r.type : undefined}
              />
            ),
          },
          {
            id: 'type',
            header: 'Type',
            width: '56px',
            min: 'mid',
            cell: (r) => <span className={ui.light}>{r.type}</span>,
          },
          {
            id: 'recommendation',
            header: 'Recommendation',
            width: 'minmax(0,1fr)',
            min: 'mid',
            cell: (r) => (
              <span className="font-console-mono flex items-center gap-2 text-[11px] whitespace-nowrap">
                <span className={cn('flex flex-col', ui.xlight)}>
                  <span>v {r.from}</span>
                  <span>c {r.fromChart}</span>
                </span>
                <span className={ui.xlight}>→</span>
                <span className="flex flex-col font-semibold">
                  <span>{r.to}</span>
                  <span>{r.toChart}</span>
                </span>
              </span>
            ),
          },
          {
            id: 'table',
            header: 'Compatibility Table',
            width: '170px',
            min: 'full',
            cell: () => (
              <span className="truncate text-[12px] text-(--s-action) underline underline-offset-2">
                View compatibility table
              </span>
            ),
          },
          {
            id: 'fix',
            header: '',
            width: '92px',
            cell: () => (
              <FixButton
                state={s.addon}
                demo="fix-addon"
                onFix={onFix}
              />
            ),
          },
        ]}
      />
    </div>
  )
}

function DeprecationsTable({
  s,
  layout,
  onFix,
}: {
  s: DemoState
  layout: Layout
  onFix: () => void
}) {
  return (
    <Table
      layout={layout}
      rows={[deprecation]}
      rowKey={(r) => r.api}
      cols={[
        {
          id: 'deprecated',
          header: 'Deprecated',
          width: 'minmax(0,1.2fr)',
          cell: (r) => (
            <Stacked
              first={
                <span className="font-console-mono text-[11px]">
                  {r.api}: {r.name}
                </span>
              }
              second={`removed in ${r.removedIn}`}
            />
          ),
        },
        {
          id: 'fix',
          header: 'Fix',
          width: 'minmax(0,1fr)',
          min: 'mid',
          cell: (r) => (
            <span className="font-console-mono truncate text-[11px]">
              {r.fix}: {r.name}
            </span>
          ),
        },
        {
          id: 'repository',
          header: 'Repository',
          width: '92px',
          cell: () => (
            <FixButton
              state={s.dep}
              demo="fix-dep"
              onFix={onFix}
            />
          ),
        },
      ]}
    />
  )
}

function CustomResources({
  s,
  layout,
  onQuery,
}: {
  s: DemoState
  layout: Layout
  onQuery: (q: string) => void
}) {
  const q = s.crQuery.trim().toLowerCase()
  const rows = deprecatedCRs.filter(
    (r) =>
      !q || [r.name, r.group, r.kind].some((v) => v.toLowerCase().includes(q))
  )
  return (
    <div className="flex flex-col">
      <div className="p-3">
        <input
          value={s.crQuery}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search custom resources"
          aria-label="Search custom resources"
          className={cn(
            'h-8 w-full border bg-transparent px-2.5 text-[12px] outline-none placeholder:text-(--s-faint) focus:border-(--s-action-line)',
            radius.inner,
            ui.line
          )}
        />
      </div>
      {rows.length === 0 ? (
        <span className={cn('px-4 pb-4 text-[12px]', ui.xlight)}>
          No custom resources match
        </span>
      ) : (
        <Table
          layout={layout}
          rows={rows}
          rowKey={(r) => `${r.group}/${r.kind}`}
          cols={[
            {
              id: 'name',
              header: 'Name',
              width: 'minmax(0,1fr)',
              cell: (r) => (
                <Stacked
                  first={r.name}
                  second={layout === 'full' ? undefined : r.kind}
                />
              ),
            },
            {
              id: 'group',
              header: 'Group',
              width: 'minmax(0,1fr)',
              min: 'full',
              cell: (r) => <Mono>{r.group}</Mono>,
            },
            {
              id: 'kind',
              header: 'Kind',
              width: 'minmax(0,1fr)',
              min: 'full',
              cell: (r) => <span className="truncate">{r.kind}</span>,
            },
            {
              id: 'version',
              header: 'Version',
              width: '72px',
              cell: (r) => <Chip tone="warning">{r.version}</Chip>,
            },
            {
              id: 'next',
              header: layout === 'narrow' ? 'Next' : 'Next version',
              width: layout === 'narrow' ? '44px' : '88px',
              cell: (r) => <Chip tone="success">{r.next}</Chip>,
            },
          ]}
        />
      )}
    </div>
  )
}

/* ── Flyovers ────────────────────────────────────────────────────────── */

function Flyover({
  layout,
  title,
  onClose,
  children,
}: {
  layout: Layout
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <motion.div
      role="dialog"
      aria-label={title}
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        'absolute inset-y-0 right-0 z-10 flex flex-col border-l shadow-(--s-glow)',
        ui.line,
        ui.fill,
        layout === 'full'
          ? 'w-[52%]'
          : layout === 'mid'
            ? 'w-[78%]'
            : 'w-full border-l-0'
      )}
    >
      <div
        className={cn(
          'flex h-12 shrink-0 items-center gap-2.5 border-b px-4',
          ui.line
        )}
      >
        <KubernetesAltIcon
          size={15}
          className={ui.light}
        />
        <span className="min-w-0 flex-1 truncate font-semibold">{title}</span>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={cn(
            'flex size-7 shrink-0 items-center justify-center hover:bg-(--s-fill2)',
            radius.inner,
            ui.light
          )}
        >
          <CloseIcon size={13} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {children}
      </div>
    </motion.div>
  )
}

const statusChip = {
  running: { tone: 'neutral', label: 'Running' },
  completed: { tone: 'success', label: 'Runs completed' },
  none: { tone: 'neutral', label: 'Pending' },
} as const

/** ClusterUpgradeAgentFlyover: runtime, status, retry, and one card a step. */
function UpgradeRun({
  s,
  layout,
  onRetry,
}: {
  s: DemoState
  layout: Layout
  onRetry: () => void
}) {
  const Runtime = runtimes[s.runtime]
  const status = statusChip[s.upgrade]
  const narrow = layout === 'narrow'
  return (
    <>
      <div
        className={cn(
          'flex flex-wrap items-end gap-x-8 gap-y-3 border px-4 py-3',
          radius.card,
          ui.line
        )}
      >
        <Stacked
          label
          first="Runtime"
          second={
            <span className="flex items-center gap-1.5">
              <Runtime.Mark size={12} />
              {Runtime.name}
            </span>
          }
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className={cn('text-[11px]', ui.xlight)}>Status</span>
          <span data-demo="run-status">
            <Chip tone={status.tone}>
              {s.upgrade === 'running' && <Spinner />}
              {status.label}
            </Chip>
          </span>
        </span>
        <button
          type="button"
          onClick={onRetry}
          className={cn(button, radius.inner, secondaryButton)}
        >
          <ReloadIcon size={12} />
          Retry upgrade
        </button>
      </div>
      {runSteps(s.cluster).map((step, i) => {
        const done = i < s.stepsDone
        const running = s.upgrade === 'running' && i === s.stepsDone
        return (
          <motion.div
            key={step.name}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: i <= s.stepsDone ? 1 : 0.55, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            className={cn(
              'flex items-center gap-3 border-l-[3px] border-(--s-line-strong) bg-(--s-card) py-3 pr-3 pl-4',
              radius.inner,
              narrow && 'flex-wrap'
            )}
          >
            <span className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
              <span className="truncate font-semibold">{step.name}</span>
              <span className={cn('truncate text-[12px]', ui.light)}>
                {step.prompt}
              </span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {running && (
                <span className={cn(button, radius.inner, secondaryButton)}>
                  <Spinner />
                  View run progress
                </span>
              )}
              {done && step.pr && (
                <span className={cn(button, radius.inner, actionButton)}>
                  <PrOpenIcon size={12} />
                  Ready for review
                </span>
              )}
              {done && !step.pr ? (
                <CheckRoundedIcon
                  size={18}
                  className="shrink-0 text-(--s-success)"
                />
              ) : (
                <CircleDashIcon />
              )}
            </span>
          </motion.div>
        )
      })}
    </>
  )
}

function Changelog({ s, version }: { s: DemoState; version: string }) {
  return (
    <>
      <div
        className={cn(
          'grid grid-cols-2 gap-x-6 gap-y-3 border px-4 py-3',
          radius.card,
          ui.line
        )}
      >
        <Stacked
          label
          first="Cluster"
          second={s.cluster}
        />
        <Stacked
          label
          first="Current version"
          second={version}
        />
        <span className="col-span-2">
          <Stacked
            label
            first="Public changelog"
            second={
              <a
                href="https://github.com/kubernetes/kubernetes/blob/master/CHANGELOG/CHANGELOG-1.32.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-(--s-action) underline underline-offset-2"
              >
                CHANGELOG-1.32.md
              </a>
            }
          />
        </span>
      </div>
      <div
        className={cn(
          'flex flex-col gap-4 border bg-(--s-card) px-4 py-3',
          radius.card,
          ui.line
        )}
      >
        {changelog.map((section) => (
          <div
            key={section.title}
            className="flex flex-col gap-2"
          >
            <span className={cn('border-b pb-1.5 font-semibold', ui.line)}>
              {section.title}
            </span>
            <ul
              className={cn(
                'm-0 flex list-disc flex-col gap-1.5 pl-5 text-[12px]',
                ui.light
              )}
            >
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}
