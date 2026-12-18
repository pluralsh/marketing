'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { BenefitStage } from './BenefitShots'
import {
  KubernetesAltIcon,
  MonitorIcon,
  PrOpenIcon,
  StackIcon,
  WarningShieldIcon,
  WorkbenchIcon,
} from './consoleIcons'
import {
  actionButton,
  AgentAvatar,
  agentFrame,
  Card,
  Check,
  Chip,
  Connector,
  Contours,
  Cursor,
  radius,
  type ShotTheme,
  shotThemes,
  SnippetStage,
  Spinner,
  ui,
} from './shotKit'
import { useLoopPhase } from './useLoopPhase'

/*
 * Shots for the fleet management solution page: the Kubernetes dashboard,
 * Stacks, Global Services and the pull-based security model. Names follow
 * the Plural docs examples (gke-demo, fabric: edge, the sre group); the rest
 * is illustrative. See docs/product-shots.md.
 */

const mono = 'font-console-mono text-[11px]'

/** Card header: icon tile, title, subtitle and a chip on the right. */
function CardHeader({
  icon,
  title,
  subtitle,
  chip,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  chip?: React.ReactNode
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
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {subtitle && (
          <span className={cn('block truncate text-[12px]', ui.xlight)}>
            {subtitle}
          </span>
        )}
      </span>
      {chip}
    </div>
  )
}

/** Card footer: status on the left, next step on the right. */
function Footer({
  status,
  next,
}: {
  status: React.ReactNode
  next?: React.ReactNode
}) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
        ui.line
      )}
    >
      <span className="flex min-w-0 items-center gap-2">{status}</span>
      {next && (
        <span className="flex shrink-0 items-center gap-1.5 font-semibold whitespace-nowrap text-(--s-action)">
          {next}
        </span>
      )}
    </div>
  )
}

const pods = [
  { name: 'payments-api-7d9f', ns: 'payments', status: 'Running' },
  { name: 'checkout-api-5c2a', ns: 'payments', status: 'Running' },
  { name: 'ingress-nginx-8b1e', ns: 'ingress', status: 'Running' },
  { name: 'cert-manager-4f6d', ns: 'cert-manager', status: 'Pending' },
] as const

/**
 * See: one cluster in the built-in Kubernetes dashboard, with its pods,
 * a log tail and access resolved from the viewer's SSO group.
 */
export function DashboardShot({ theme }: { theme?: ShotTheme } = {}) {
  return (
    <SnippetStage theme={theme}>
      <Card>
        <CardHeader
          icon={<KubernetesAltIcon size={13} />}
          title="prod-us-east"
          subtitle="Kubernetes dashboard · Pods"
          chip={<Chip tone="success">Healthy</Chip>}
        />
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {pods.map((pod) => (
            <li
              key={pod.name}
              className="flex items-center gap-3"
            >
              <span className="min-w-0 flex-1 truncate">{pod.name}</span>
              <span className={cn(mono, 'w-[84px] truncate', ui.xlight)}>
                {pod.ns}
              </span>
              <Chip
                tone={pod.status === 'Running' ? 'success' : 'warning'}
                className="w-[70px] justify-center"
              >
                {pod.status}
              </Chip>
            </li>
          ))}
        </ul>
        <div
          className={cn(
            'mx-4 mb-3.5 flex flex-col gap-1 border px-3 py-2.5 leading-relaxed',
            radius.inner,
            ui.line,
            mono,
            'bg-(--s-well)'
          )}
        >
          <span className={ui.xlight}>payments-api-7d9f · logs</span>
          <span className={ui.light}>GET /v1/charges 200 · 41ms</span>
          <span className={ui.light}>POST /v1/refunds 201 · 63ms</span>
        </div>
        <Footer
          status={
            <>
              <Check />
              <span className="truncate">
                Signed in with SSO · group <b>sre</b>
              </span>
            </>
          }
          next="cluster-admin"
        />
      </Card>
    </SnippetStage>
  )
}

const planLines = [
  { sign: '+', name: 'google_compute_network.vpc' },
  { sign: '+', name: 'google_container_cluster.primary' },
  { sign: '+', name: 'google_container_node_pool.default' },
  { sign: '+', name: 'plural_cluster.gke_demo' },
] as const

/**
 * Provision: one pull request runs a plan on the gke-demo stack, which
 * creates the network and the Kubernetes cluster, waiting on approval.
 */
export function StackRunShot({ theme }: { theme?: ShotTheme } = {}) {
  return (
    <SnippetStage theme={theme}>
      <Card>
        <CardHeader
          icon={<PrOpenIcon size={13} />}
          title="Add GKE cluster for checkout"
          subtitle="fleet · PR #418 · gke-cluster/"
          chip={<Chip tone="success">Open</Chip>}
        />
      </Card>
      <Connector />
      <Card>
        <CardHeader
          icon={<StackIcon size={13} />}
          title="gke-demo"
          subtitle="Stack · Terraform · plan run"
          chip={<Chip tone="info">Planned</Chip>}
        />
        <ul
          className={cn('m-0 flex list-none flex-col gap-2 px-4 py-3.5', mono)}
        >
          {planLines.map((line) => (
            <li
              key={line.name}
              className="flex items-center gap-2.5"
            >
              <span className="text-(--s-success)">{line.sign}</span>
              <span className={cn('truncate', ui.light)}>{line.name}</span>
            </li>
          ))}
          <li className={cn('pt-1', ui.xlight)}>
            Plan: 4 to add, 0 to change, 0 to destroy
          </li>
        </ul>
        <Footer
          status={
            <>
              <span className="flex shrink-0">
                <Spinner />
              </span>
              <span className={cn('truncate', ui.xlight)}>
                Waiting for approval
              </span>
            </>
          }
          next={
            <span className={cn('px-2.5 py-1', radius.inner, actionButton)}>
              Approve →
            </span>
          }
        />
      </Card>
    </SnippetStage>
  )
}

const edgeClusters = [
  { name: 'edge-store-140', state: 'synced' },
  { name: 'edge-store-141', state: 'synced' },
  { name: 'edge-store-143', state: 'new' },
] as const

/**
 * Consistent: a global service targets a tag, so a cluster that joins with
 * that tag picks the service up on its own.
 */
export function GlobalServiceShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <Card className="text-[12px]">
        <div
          className={cn(
            'flex items-center justify-between gap-2 border-b px-3 py-2.5',
            ui.line
          )}
        >
          <span className="min-w-0">
            <span className="block truncate font-semibold">system-upgrade</span>
            <span className={cn('block truncate', ui.xlight)}>
              Global service
            </span>
          </span>
          <Chip className={mono}>fabric: edge</Chip>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 px-3 py-2.5">
          {edgeClusters.map((cluster) => (
            <li
              key={cluster.name}
              className="flex items-center justify-between gap-2"
            >
              <span className="truncate">
                {cluster.name}
                {cluster.state === 'new' && (
                  <span className={ui.xlight}> · joined</span>
                )}
              </span>
              {cluster.state === 'new' ? (
                <Chip>
                  <Spinner /> Syncing
                </Chip>
              ) : (
                <Chip tone="success">Synced</Chip>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </BenefitStage>
  )
}

const tree = [
  { depth: 0, kind: 'Project', name: 'payments' },
  { depth: 1, kind: 'Cluster', name: 'prod-us-east' },
  { depth: 2, kind: 'Service', name: 'payments-api' },
] as const

/**
 * Secure: write access granted to an SSO group on a project flows down to
 * its clusters and services, and the cluster only connects out.
 */
export function PermissionsShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <Card className="text-[12px]">
        <div
          className={cn(
            'flex items-center justify-between gap-2 border-b px-3 py-2.5',
            ui.line
          )}
        >
          <span className="flex min-w-0 items-center gap-2 font-semibold">
            <WarningShieldIcon size={13} /> SSO group payments-eng
          </span>
          <Chip tone="info">Write</Chip>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 px-3 py-2.5">
          {tree.map((node) => (
            <li
              key={node.name}
              style={{ paddingLeft: node.depth * 14 }}
              className="flex items-center justify-between gap-2"
            >
              <span className="truncate">
                <span className={ui.xlight}>
                  {node.depth > 0 && '└ '}
                  {node.kind}
                </span>{' '}
                {node.name}
              </span>
              <span className={cn('shrink-0', ui.xlight)}>
                {node.depth === 0 ? 'Granted' : 'Inherited'}
              </span>
            </li>
          ))}
        </ul>
        <div
          className={cn(
            'flex items-center gap-2 border-t px-3 py-2.5',
            ui.line
          )}
        >
          <Check />
          <span className="truncate">Agent connects out · 0 inbound ports</span>
        </div>
      </Card>
    </BenefitStage>
  )
}

const clusterKinds = [
  { label: 'EKS', x: 15, y: 22 },
  { label: 'AKS', x: 50, y: 8 },
  { label: 'GKE', x: 85, y: 22 },
  { label: 'On-prem', x: 24, y: 88 },
  { label: 'Edge', x: 76, y: 88 },
]

/** Unified: every kind of cluster connected to one control plane. */
export function ControlPlaneShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <BenefitStage theme={theme}>
      <div className="relative h-[170px] text-[12px]">
        <svg
          className="absolute inset-0 size-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          {clusterKinds.map((node) => (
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
        {clusterKinds.map((node) => (
          <div
            key={node.label}
            style={{ left: `${node.x}%`, top: `${node.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <Card className="flex items-center gap-1.5 px-2.5 py-1.5 text-[12px] whitespace-nowrap">
              <KubernetesAltIcon size={11} /> {node.label}
            </Card>
          </div>
        ))}
        <Card className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-3 py-2 text-[12px] font-semibold whitespace-nowrap">
          Plural control plane
        </Card>
      </div>
    </BenefitStage>
  )
}

const upgradeFindings = [
  {
    text: 'ingress-nginx 1.9 not supported on 1.33',
    tone: 'warning',
    chip: 'Blocker',
  },
  {
    text: 'PodSecurityPolicy in 2 charts',
    tone: 'warning',
    chip: 'Deprecated',
  },
  { text: '11 add-ons ready for 1.33', tone: 'success', chip: 'Ready' },
] as const

/**
 * Agentic workflows: you prompt a workbench for the next Kubernetes version;
 * the agent flags blockers and opens the PRs, which wait for your review.
 */
export function WorkbenchUpgradeShot({ theme }: { theme?: ShotTheme } = {}) {
  // 0 typed, 1 cursor on send, 2 you click send, 3-5 findings,
  // 6 PRs opened and the cursor moves on to Review
  const AT_SEND = 1
  const SENT = 2
  const DONE = upgradeFindings.length + 3
  const { ref, phase } = useLoopPhase(DONE, { stepMs: 900, holdMs: 3200 })
  const done = phase >= DONE
  const sent = phase >= SENT

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <div
          className={cn(
            'flex items-center gap-1.5 px-4 pt-3 text-[12px]',
            ui.xlight
          )}
        >
          <WorkbenchIcon size={12} /> New job in upgrade-planner
        </div>
        <div className="flex items-center gap-3 px-4 pt-2 pb-3">
          <span className="min-w-0 flex-1 truncate">
            Upgrade prod-us-east to 1.33
            {!sent && (
              <span className="ml-0.5 inline-block h-[1.1em] w-px animate-pulse bg-(--s-text) align-middle" />
            )}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              'flex size-7 shrink-0 items-center justify-center',
              radius.inner,
              sent
                ? 'border border-(--s-line) bg-(--s-fill2) text-(--s-faint)'
                : actionButton,
              'transition-colors duration-200'
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className="size-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 19V5 M5 12l7-7 7 7" />
            </svg>
          </span>
        </div>
      </Card>
      <Connector />
      <Card className={agentFrame}>
        <div
          className={cn(
            'flex items-center gap-2.5 border-b px-4 py-3',
            ui.line
          )}
        >
          <AgentAvatar size={20} />
          <span className="truncate font-semibold">upgrade-planner</span>
          <span className="ml-auto">
            {!sent ? (
              <Chip key="idle">Idle</Chip>
            ) : done ? (
              <Chip
                key="done"
                tone="success"
              >
                Done in 6m
              </Chip>
            ) : (
              <Chip
                key="running"
                tone="info"
              >
                <Spinner /> Running
              </Chip>
            )}
          </span>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
          {upgradeFindings.map((finding, i) => (
            <motion.li
              key={finding.text}
              initial={false}
              animate={{ opacity: phase > i + SENT ? 1 : 0.15 }}
              transition={{ duration: 0.3 }}
              className="flex items-center justify-between gap-3"
            >
              <span className={cn('min-w-0 truncate', ui.light)}>
                {finding.text}
              </span>
              <Chip
                tone={finding.tone}
                className="w-[84px] justify-center"
              >
                {finding.chip}
              </Chip>
            </motion.li>
          ))}
        </ul>
        <Footer
          status={
            done ? (
              <>
                <Check />
                <span className="truncate font-semibold">3 PRs opened</span>
              </>
            ) : (
              <>
                <span className="flex shrink-0">
                  <Spinner />
                </span>
                <span className={cn('truncate', ui.xlight)}>
                  {sent
                    ? 'Checking the fleet for 1.33'
                    : 'Waiting for a prompt'}
                </span>
              </>
            )
          }
          next={
            done ? (
              <>
                <PrOpenIcon size={12} /> Review →
              </>
            ) : undefined
          }
        />
      </Card>
      <Cursor
        at={
          done
            ? { left: 'calc(100% - 44px)', top: 'calc(100% - 26px)' }
            : phase >= AT_SEND
              ? { left: 'calc(100% - 26px)', top: '56px' }
              : { left: '62%', top: '120px' }
        }
        pressed={phase === SENT}
      />
    </SnippetStage>
  )
}

/*
 * Hero: the console's cd › clusters screen, cropped. Tabs, column names and
 * chip wording follow pluralsh/console (cd/clusters/ClustersColumns.tsx and
 * ClusterUpgradeButton.tsx). Distros cover cloud (EKS, GKE, AKS), on-prem
 * (RKE) and edge (K3s). Cluster names are illustrative. When the console
 * window from the product-shot export work lands, this can move onto
 * ConsoleWindowStage.
 */

const cdTabs = ['Clusters', 'Services', 'Global Services', 'Pipelines']

const railIcons = [KubernetesAltIcon, StackIcon, WorkbenchIcon, MonitorIcon]

const consoleClusters = [
  { name: 'prod-us-east', distro: 'EKS', version: 'v1.33', upgrades: 3 },
  { name: 'prod-eu-west', distro: 'GKE', version: 'v1.33', upgrades: 3 },
  { name: 'prod-ap-south', distro: 'AKS', version: 'v1.32', upgrades: 2 },
  { name: 'dc-frankfurt', distro: 'RKE', version: 'v1.32', upgrades: 3 },
  { name: 'edge-store-142', distro: 'K3s', version: 'v1.31', upgrades: 3 },
] as const

const upgradeTone = (n: number) =>
  n === 3 ? 'success' : n === 2 ? 'warning' : 'danger'

const clusterGrid =
  'grid grid-cols-[minmax(0,1.5fr)_72px_56px_52px_96px] items-center gap-3'

export function FleetConsoleHero({ theme = 'dark' }: { theme?: ShotTheme }) {
  return (
    <div
      aria-hidden="true"
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className="font-console relative flex overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) pt-[clamp(20px,5%,40px)] pl-[clamp(20px,5%,40px)] text-[12px] text-(--s-text)"
    >
      <Contours />
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-tl-[10px] border-t border-l border-(--s-line-strong) bg-(--s-card) shadow-(--s-glow)">
        <div
          className={cn('flex h-10 shrink-0 items-center border-b', ui.line)}
        >
          <span className="flex w-11 shrink-0 items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/brand/plural-app-logo.svg"
              alt=""
              width={16}
              height={16}
              className={theme === 'light' ? 'invert' : undefined}
            />
          </span>
          <span className="flex items-center gap-2 pl-1">
            <span className={ui.xlight}>cd</span>
            <span className="text-(--s-faint)">/</span>
            <span>clusters</span>
          </span>
        </div>
        <div className="flex min-h-0 flex-1">
          <nav
            className={cn(
              'flex w-11 shrink-0 flex-col items-center gap-1 border-r py-2',
              ui.line
            )}
          >
            {railIcons.map((RailIcon, i) => (
              <span
                key={i}
                className={cn(
                  'flex size-8 items-center justify-center',
                  radius.inner,
                  i === 0
                    ? 'bg-(--s-fill2) text-(--s-text)'
                    : 'text-(--s-faint)'
                )}
              >
                <RailIcon size={14} />
              </span>
            ))}
          </nav>
          <div className="min-w-0 flex-1 overflow-hidden bg-(--s-well) px-4 pt-3 pb-4">
            <div className="mb-3 flex gap-1 overflow-hidden whitespace-nowrap">
              {cdTabs.map((tab, i) => (
                <span
                  key={tab}
                  className={cn(
                    'px-2.5 py-1.5',
                    radius.inner,
                    i === 0
                      ? 'bg-(--s-fill2) font-semibold text-(--s-text)'
                      : ui.xlight
                  )}
                >
                  {tab}
                </span>
              ))}
            </div>
            <div
              className={cn(
                'min-w-[460px] overflow-hidden border',
                radius.card,
                ui.line,
                ui.card
              )}
            >
              <div
                className={cn(
                  clusterGrid,
                  'border-b px-3.5 py-2 text-[11px] font-semibold',
                  ui.line,
                  ui.xlight,
                  ui.fill
                )}
              >
                <span>Cluster</span>
                <span>Agent</span>
                <span>Provider</span>
                <span>Version</span>
                <span>Upgradeable</span>
              </div>
              {consoleClusters.map((cluster, i) => (
                <div
                  key={cluster.name}
                  className={cn(
                    clusterGrid,
                    'px-3.5 py-2.5',
                    i > 0 && 'border-t',
                    ui.line
                  )}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {cluster.name}
                    </span>
                    <span
                      className={cn('block truncate text-[11px]', ui.xlight)}
                    >
                      handle: {cluster.name}
                    </span>
                  </span>
                  <span>
                    <Chip tone="success">Healthy</Chip>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <KubernetesAltIcon size={11} />
                    {cluster.distro}
                  </span>
                  <span className={cn(mono, ui.light)}>{cluster.version}</span>
                  <span>
                    <Chip tone={upgradeTone(cluster.upgrades)}>
                      Upgrades {cluster.upgrades}/3
                    </Chip>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
