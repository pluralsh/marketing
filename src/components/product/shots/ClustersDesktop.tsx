'use client'

import { useEffect } from 'react'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/utils/cn'

import { AddIcon, CloseIcon, KubernetesAltIcon } from '../consoleIcons'
import { GitHubLogo } from '../integrationLogos'
import {
  actionButton,
  Check,
  Chip,
  chipTones,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'

/*
 * The Continuous Deployment hero: the console's CD area (pluralsh/console,
 * cd/ContinuousDeployment.tsx) with its Clusters and Services tabs,
 * simplified. Clusters follows cd/clusters/Clusters.tsx and ClustersColumns
 * (Cluster, Agent, Provider, Version, CPU, Health; tag filter and
 * All/Healthy/Unhealthy sub-tabs). Services follows cd/services/Services.tsx
 * and ServicesColumns (Deployment, Cluster, Reference, Last updated, Status;
 * status sub-tabs from ServicesFilters, chips from ServiceStatusChip).
 *
 * The script filters the fleet to `tier: prod` (EKS, GKE, AKS and an
 * on-prem cluster in one table), opens Services, and the payments-api global
 * service rolls a new commit out to each of those clusters, Stale to Synced
 * to Healthy. Visitors can switch tabs, filter, search and pick rows.
 *
 * Data is illustrative: cluster names follow ClustersTableShot; prod-uk-south,
 * dc-chicago, payments-api and the commit SHAs are made up.
 */

/* ── Data ────────────────────────────────────────────────────────────── */

type Distro = 'eks' | 'gke' | 'aks' | 'k3s' | 'byok'

const distroNames: Record<Distro, string> = {
  eks: 'EKS',
  gke: 'GKE',
  aks: 'AKS',
  k3s: 'K3s',
  byok: 'BYOK',
}

type Cluster = {
  name: string
  distro: Distro
  where: string
  version: string
  target: string
  kubelet: string
  cpu: [used: number, total: number]
  score: number
  healthy: boolean
  tier: 'prod' | 'staging' | 'edge'
}

const clusters: Cluster[] = [
  {
    name: 'prod-us-east',
    distro: 'eks',
    where: 'AWS us-east-1',
    version: 'v1.33',
    target: 'v1.33',
    kubelet: 'v1.33',
    cpu: [41.2, 96],
    score: 94,
    healthy: true,
    tier: 'prod',
  },
  {
    name: 'prod-eu-west',
    distro: 'gke',
    where: 'GCP europe-west1',
    version: 'v1.32',
    target: 'v1.33',
    kubelet: 'v1.32',
    cpu: [28.6, 64],
    score: 88,
    healthy: true,
    tier: 'prod',
  },
  {
    name: 'prod-uk-south',
    distro: 'aks',
    where: 'Azure uksouth',
    version: 'v1.33',
    target: 'v1.33',
    kubelet: 'v1.33',
    cpu: [19.4, 48],
    score: 91,
    healthy: true,
    tier: 'prod',
  },
  {
    name: 'dc-chicago',
    distro: 'byok',
    where: 'On-prem',
    version: 'v1.31',
    target: 'v1.31',
    kubelet: 'v1.31',
    cpu: [52.8, 128],
    score: 82,
    healthy: true,
    tier: 'prod',
  },
  {
    name: 'staging',
    distro: 'aks',
    where: 'Azure eastus',
    version: 'v1.33',
    target: 'v1.33',
    kubelet: 'v1.33',
    cpu: [6.1, 24],
    score: 72,
    healthy: true,
    tier: 'staging',
  },
  {
    name: 'edge-store-142',
    distro: 'k3s',
    where: 'On-prem edge',
    version: 'v1.31',
    target: 'v1.32',
    kubelet: 'v1.31',
    cpu: [1.2, 4],
    score: 46,
    healthy: false,
    tier: 'edge',
  },
]

const clusterByName = Object.fromEntries(clusters.map((c) => [c.name, c]))
const PROD_TAG = 'tier: prod'

/** The global service and the clusters it targets, in rollout order. */
const GLOBAL = 'payments-api'
const rolloutClusters = clusters
  .filter((c) => c.tier === 'prod')
  .map((c) => c.name)
const OLD_REF = '4a7d0b2'
const NEW_REF = '9f3c2e1'
const COMMIT = 'Bump payments-api to 2.4.0'

type Status = 'HEALTHY' | 'SYNCED' | 'STALE' | 'FAILED'

const statusLabel: Record<Status, string> = {
  HEALTHY: 'Healthy',
  SYNCED: 'Synced',
  STALE: 'Stale',
  FAILED: 'Failed',
}

/** serviceStatusToSeverity in ServiceStatusChip.tsx. */
const statusTone: Record<Status, keyof typeof chipTones> = {
  HEALTHY: 'success',
  SYNCED: 'info',
  STALE: 'warning',
  FAILED: 'danger',
}

type Service = {
  id: string
  name: string
  namespace: string
  cluster: string
  ref: string
  folder: string
  updated: string
  status: Status
  components: string
  syncing?: boolean
  global?: boolean
}

const otherServices: Service[] = [
  {
    id: 'dns-us',
    name: 'external-dns',
    namespace: 'external-dns',
    cluster: 'prod-us-east',
    ref: 'c81e4f0',
    folder: 'charts/external-dns',
    updated: '3 days ago',
    status: 'HEALTHY',
    components: '2/2',
  },
  {
    id: 'dns-eu',
    name: 'external-dns',
    namespace: 'external-dns',
    cluster: 'prod-eu-west',
    ref: 'c81e4f0',
    folder: 'charts/external-dns',
    updated: '3 days ago',
    status: 'HEALTHY',
    components: '2/2',
  },
  {
    id: 'cert-staging',
    name: 'cert-manager',
    namespace: 'cert-manager',
    cluster: 'staging',
    ref: '07bd9a3',
    folder: 'charts/cert-manager',
    updated: '5 days ago',
    status: 'HEALTHY',
    components: '4/4',
  },
  {
    id: 'ingress-edge',
    name: 'ingress-nginx',
    namespace: 'ingress-nginx',
    cluster: 'edge-store-142',
    ref: 'e2290c6',
    folder: 'charts/ingress-nginx',
    updated: '6 days ago',
    status: 'STALE',
    components: '2/3',
  },
]

/* ── State and script ────────────────────────────────────────────────── */

type Tab = 'clusters' | 'services'
type ClusterFilter = 'ALL' | 'HEALTHY' | 'UNHEALTHY'
type ServiceFilter = 'ALL' | Status

type DemoState = {
  tab: Tab
  tagged: boolean
  clusterFilter: ClusterFilter
  serviceFilter: ServiceFilter
  q: string
  /** Rollout of NEW_REF: started, and how many clusters are Healthy on it. */
  started: boolean
  synced: number
  cluster: string
  service: string
}

const initial: DemoState = {
  tab: 'clusters',
  tagged: false,
  clusterFilter: 'ALL',
  serviceFilter: 'ALL',
  q: '',
  started: false,
  synced: 0,
  cluster: 'prod-us-east',
  service: `${GLOBAL}-prod-us-east`,
}

const SYNC_MS = 1300

const script: DemoStep<DemoState>[] = [
  { ms: 2400 },
  { ms: 900, target: 'tag-filter' },
  {
    ms: 2600,
    target: 'tag-filter',
    press: true,
    apply: (s) => ({ ...s, tagged: true }),
  },
  { ms: 900, target: 'tab-services' },
  {
    ms: SYNC_MS * rolloutClusters.length + 1600,
    target: 'tab-services',
    press: true,
    apply: (s) => ({ ...s, tab: 'services', q: '', started: true, synced: 0 }),
  },
  { ms: 900, target: 'status-HEALTHY' },
  {
    ms: 3200,
    target: 'status-HEALTHY',
    press: true,
    apply: (s) => ({ ...s, serviceFilter: 'HEALTHY' }),
  },
]

function servicesFor(s: DemoState): Service[] {
  const rollout = rolloutClusters.map((cluster, i): Service => {
    const done = s.started && i < s.synced
    const syncing = s.started && i === s.synced
    return {
      id: `${GLOBAL}-${cluster}`,
      name: GLOBAL,
      namespace: 'payments',
      cluster,
      ref: done || syncing ? NEW_REF : OLD_REF,
      folder: 'charts/payments-api',
      updated: done || syncing ? 'Just now' : '2 days ago',
      status: done ? 'HEALTHY' : syncing ? 'SYNCED' : 'STALE',
      components: done ? '3/3' : syncing ? '1/3' : '3/3',
      syncing,
      global: true,
    }
  })
  return [...rollout, ...otherServices]
}

/* ── The window ──────────────────────────────────────────────────────── */

export function ClustersDesktop({ theme = 'dark' }: { theme?: ShotTheme }) {
  const demo = useConsoleDemo(initial, script)
  const { s, setS, act, width } = demo
  const reduced = useReducedMotion()

  const full = width >= 960
  const mid = width >= 640
  const narrow = !mid

  // The rollout moves one cluster at a time once it has started, whether the
  // script or the visitor opened Services.
  const rolling =
    s.tab === 'services' && s.started && s.synced < rolloutClusters.length
  useEffect(() => {
    if (!rolling) return
    const t = setTimeout(
      () => setS((p) => ({ ...p, synced: p.synced + 1 })),
      SYNC_MS
    )
    return () => clearTimeout(t)
  }, [rolling, s.synced, setS])

  const openTab = (tab: Tab) =>
    act((p) => ({
      ...p,
      tab,
      q: '',
      ...(tab === 'services' && !p.started
        ? { started: true, synced: reduced ? rolloutClusters.length : 0 }
        : {}),
    }))

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive Continuous Deployment demo"
      section="cd"
      crumbs={['cd', s.tab]}
      height={600}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <Toolbar
          s={s}
          full={full}
          narrow={narrow}
          search={width >= 820}
          onTab={openTab}
          onSearch={(q) => act((p) => ({ ...p, q }))}
        />
        <div className="flex min-h-0 flex-1">
          <AnimatePresence
            mode="wait"
            initial={false}
          >
            <motion.div
              key={s.tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-0 flex-1"
            >
              {s.tab === 'clusters' ? (
                <ClustersPage
                  s={s}
                  full={full}
                  narrow={narrow}
                  onTag={() => act((p) => ({ ...p, tagged: !p.tagged }))}
                  onFilter={(clusterFilter) =>
                    act((p) => ({ ...p, clusterFilter }))
                  }
                  onPick={(cluster) => act((p) => ({ ...p, cluster }))}
                />
              ) : (
                <ServicesPage
                  s={s}
                  full={full}
                  wide={width >= 1120}
                  narrow={narrow}
                  onFilter={(serviceFilter) =>
                    act((p) => ({ ...p, serviceFilter }))
                  }
                  onPick={(service) => act((p) => ({ ...p, service }))}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </ConsoleWindow>
  )
}

/* ── Toolbar: CD tabs, search and the page action ────────────────────── */

const cdTabs: { id: Tab | null; label: string }[] = [
  { id: 'clusters', label: 'Clusters' },
  { id: 'services', label: 'Services' },
  { id: null, label: 'Global Services' },
  { id: null, label: 'Repositories' },
  { id: null, label: 'Pipelines' },
]

function Toolbar({
  s,
  full,
  narrow,
  search,
  onTab,
  onSearch,
}: {
  s: DemoState
  full: boolean
  narrow: boolean
  search: boolean
  onTab: (tab: Tab) => void
  onSearch: (q: string) => void
}) {
  const tabs = cdTabs.slice(0, full ? 5 : narrow ? 2 : 3)
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-3 border-b px-3',
        ui.line,
        ui.fill
      )}
    >
      <div
        role="tablist"
        aria-label="Continuous Deployment"
        className="flex min-w-0 items-center gap-1"
      >
        {tabs.map(({ id, label }) => {
          const active = id === s.tab
          const cls = cn(
            'px-2.5 py-1.5 text-[13px] whitespace-nowrap transition-colors',
            radius.inner,
            active ? cn(ui.fillTwo, 'font-semibold text-(--s-text)') : ui.xlight
          )
          return id ? (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={active}
              data-demo={`tab-${id}`}
              onClick={() => onTab(id)}
              className={cn(
                cls,
                !active && 'cursor-pointer hover:text-(--s-light)'
              )}
            >
              {label}
            </button>
          ) : (
            <span
              key={label}
              className={cls}
            >
              {label}
            </span>
          )
        })}
      </div>
      {!narrow && (
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {search && (
            <label
              className={cn(
                'flex h-7 w-[190px] items-center gap-2 border px-2.5',
                radius.inner,
                ui.line,
                'bg-(--s-card)'
              )}
            >
              <SearchIcon className={ui.xlight} />
              <input
                value={s.q}
                onChange={(e) => onSearch(e.target.value)}
                placeholder={
                  s.tab === 'clusters' ? 'Search clusters' : 'Search services'
                }
                aria-label={
                  s.tab === 'clusters' ? 'Search clusters' : 'Search services'
                }
                className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-(--s-faint)"
              />
            </label>
          )}
          <span
            className={cn(
              'inline-flex h-7 items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap',
              radius.inner,
              actionButton
            )}
          >
            <AddIcon size={11} />
            {s.tab === 'clusters' ? 'Import Cluster' : 'Deploy Service'}
          </span>
        </span>
      )}
    </div>
  )
}

/* ── Clusters ────────────────────────────────────────────────────────── */

const scoreTone = (score: number) =>
  score > 60 ? 'success' : score > 40 ? 'warning' : 'danger'

function ClustersPage({
  s,
  full,
  narrow,
  onTag,
  onFilter,
  onPick,
}: {
  s: DemoState
  full: boolean
  narrow: boolean
  onTag: () => void
  onFilter: (f: ClusterFilter) => void
  onPick: (name: string) => void
}) {
  const q = s.q.trim().toLowerCase()
  const scoped = clusters.filter(
    (c) =>
      (!s.tagged || c.tier === 'prod') &&
      (!q || c.name.includes(q) || distroNames[c.distro].toLowerCase() === q)
  )
  const counts: Record<ClusterFilter, number> = {
    ALL: scoped.length,
    HEALTHY: scoped.filter((c) => c.healthy).length,
    UNHEALTHY: scoped.filter((c) => !c.healthy).length,
  }
  const rows = scoped.filter(
    (c) =>
      s.clusterFilter === 'ALL' || c.healthy === (s.clusterFilter === 'HEALTHY')
  )

  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-3',
        narrow ? 'p-3' : 'p-4'
      )}
    >
      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          data-demo="tag-filter"
          aria-pressed={s.tagged}
          onClick={onTag}
          className={cn(
            'flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 border px-2.5 text-left',
            radius.inner,
            ui.line,
            'bg-(--s-card)',
            narrow ? '' : 'max-w-[300px]'
          )}
        >
          <TagIcon className={cn('shrink-0', ui.xlight)} />
          {s.tagged ? (
            <Chip className="font-console-mono font-normal">
              {PROD_TAG}
              <CloseIcon size={8} />
            </Chip>
          ) : (
            <span className={cn('truncate text-[12px]', ui.xlight)}>
              Filter by tags
            </span>
          )}
        </button>
        {!narrow && (
          <SubTabs
            items={(['ALL', 'HEALTHY', 'UNHEALTHY'] as const).map((k) => ({
              key: k,
              label: { ALL: 'All', HEALTHY: 'Healthy', UNHEALTHY: 'Unhealthy' }[
                k
              ],
              count: counts[k],
              tone: k === 'HEALTHY' ? 'success' : 'neutral',
            }))}
            active={s.clusterFilter}
            onPick={onFilter}
          />
        )}
      </div>

      <Table>
        {narrow ? null : (
          <HeaderRow>
            <span className="min-w-0 flex-1">Cluster</span>
            {full && <span className="w-[84px] shrink-0">Agent</span>}
            <span className="w-[92px] shrink-0">Provider</span>
            <span className="w-[112px] shrink-0">Version</span>
            {full && <span className="w-[120px] shrink-0">CPU</span>}
            <span className="w-[52px] shrink-0 text-center">Health</span>
          </HeaderRow>
        )}
        <AnimatePresence initial={false}>
          {rows.map((c) => (
            <motion.div
              key={c.name}
              layout="position"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <ClusterRow
                c={c}
                full={full}
                narrow={narrow}
                active={s.cluster === c.name}
                onPick={onPick}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        {rows.length === 0 && <Empty>No clusters match</Empty>}
      </Table>
    </div>
  )
}

function ClusterRow({
  c,
  full,
  narrow,
  active,
  onPick,
}: {
  c: Cluster
  full: boolean
  narrow: boolean
  active: boolean
  onPick: (name: string) => void
}) {
  const upgrading = c.version !== c.target
  return (
    <button
      type="button"
      onClick={() => onPick(c.name)}
      aria-pressed={active}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 border-b px-3 py-2.5 text-left transition-colors hover:bg-(--s-fill)',
        ui.line,
        active && ui.fill
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-2.5">
        {narrow ? (
          <DistroTile distro={c.distro} />
        ) : (
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center border',
              radius.inner,
              ui.line,
              ui.fillTwo,
              ui.light
            )}
          >
            <KubernetesAltIcon size={14} />
          </span>
        )}
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold">{c.name}</span>
          <span className={cn('truncate text-[12px]', ui.xlight)}>
            {narrow ? (
              <>
                {distroNames[c.distro]}{' '}
                <span className="font-console-mono text-[11px]">
                  {c.version}
                </span>
              </>
            ) : (
              c.where
            )}
          </span>
        </span>
      </span>
      {full && (
        <span className="w-[84px] shrink-0">
          <Chip
            tone={c.healthy ? 'success' : 'danger'}
            className="w-[76px] justify-center"
          >
            {c.healthy ? 'Healthy' : 'Unhealthy'}
          </Chip>
        </span>
      )}
      {!narrow && (
        <span className="flex w-[92px] shrink-0 items-center gap-2">
          <DistroTile distro={c.distro} />
          <span className="text-[12px]">{distroNames[c.distro]}</span>
        </span>
      )}
      {!narrow && (
        <span className="flex w-[112px] shrink-0 flex-col">
          <span className="font-console-mono text-[11px]">{c.version}</span>
          <span
            className={cn(
              'font-console-mono text-[11px] whitespace-nowrap',
              upgrading ? 'text-(--s-info)' : ui.xlight
            )}
          >
            {upgrading ? `Target ${c.target}` : `Kubelet ${c.kubelet}`}
          </span>
        </span>
      )}
      {full && (
        <span className="flex w-[120px] shrink-0 flex-col gap-1">
          <span className={cn('text-[11px] tabular-nums', ui.xlight)}>
            {c.cpu[0]} / {c.cpu[1]} vCPU
          </span>
          <span className="h-1 w-[100px] overflow-hidden rounded-full bg-(--s-fill2)">
            <span
              className="block h-full rounded-full bg-(--s-info-line)"
              style={{ width: `${(c.cpu[0] / c.cpu[1]) * 100}%` }}
            />
          </span>
        </span>
      )}
      <span className="flex w-[52px] shrink-0 justify-center">
        <Chip
          tone={scoreTone(c.score)}
          className="w-[40px] justify-center tabular-nums"
        >
          {c.score}
        </Chip>
      </span>
    </button>
  )
}

/* ── Services ────────────────────────────────────────────────────────── */

function ServicesPage({
  s,
  full,
  wide,
  narrow,
  onFilter,
  onPick,
}: {
  s: DemoState
  full: boolean
  wide: boolean
  narrow: boolean
  onFilter: (f: ServiceFilter) => void
  onPick: (id: string) => void
}) {
  const all = servicesFor(s)
  const q = s.q.trim().toLowerCase()
  const scoped = all.filter(
    (x) => !q || x.name.includes(q) || x.cluster.includes(q)
  )
  const keys: ServiceFilter[] = ['ALL', 'HEALTHY', 'SYNCED', 'STALE', 'FAILED']
  const counts = Object.fromEntries(
    keys.map((k) => [
      k,
      k === 'ALL' ? scoped.length : scoped.filter((x) => x.status === k).length,
    ])
  ) as Record<ServiceFilter, number>
  const rows = scoped.filter(
    (x) => s.serviceFilter === 'ALL' || x.status === s.serviceFilter
  )
  const selected = all.find((x) => x.id === s.service) ?? all[0]

  return (
    <>
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-3',
          narrow ? 'p-3' : 'p-4'
        )}
      >
        <SubTabs
          items={(narrow ? keys.slice(0, 4) : keys).map((k) => ({
            key: k,
            label: k === 'ALL' ? 'All' : statusLabel[k],
            count: counts[k],
            tone: k === 'ALL' ? 'neutral' : statusTone[k],
          }))}
          active={s.serviceFilter}
          onPick={onFilter}
          wrap={narrow}
        />
        <Table>
          {!narrow && (
            <HeaderRow>
              <span className="w-[136px] shrink-0">Deployment</span>
              <span className="min-w-0 flex-1">Cluster</span>
              {full && <span className="w-[200px] shrink-0">Reference</span>}
              {wide && <span className="w-[88px] shrink-0">Last updated</span>}
              <span className="w-[108px] shrink-0">Status</span>
            </HeaderRow>
          )}
          <AnimatePresence initial={false}>
            {rows.map((x) => (
              <motion.div
                key={x.id}
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <ServiceRow
                  x={x}
                  full={full}
                  wide={wide}
                  narrow={narrow}
                  active={x.id === selected.id && full}
                  onPick={onPick}
                />
              </motion.div>
            ))}
          </AnimatePresence>
          {rows.length === 0 && <Empty>No services match</Empty>}
        </Table>
      </div>
      {full && (
        <GlobalServicePanel
          s={s}
          selected={selected}
        />
      )}
    </>
  )
}

function StatusChip({ x }: { x: Service }) {
  return (
    <Chip
      tone={statusTone[x.status]}
      className="w-[100px] justify-center"
    >
      {x.syncing && <Spinner />}
      {x.components} {statusLabel[x.status]}
    </Chip>
  )
}

function ServiceRow({
  x,
  full,
  wide,
  narrow,
  active,
  onPick,
}: {
  x: Service
  full: boolean
  wide: boolean
  narrow: boolean
  active: boolean
  onPick: (id: string) => void
}) {
  const c = clusterByName[x.cluster]
  const fresh = x.ref === NEW_REF
  return (
    <button
      type="button"
      onClick={() => onPick(x.id)}
      aria-pressed={active}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 border-b px-3 py-2 text-left transition-colors hover:bg-(--s-fill)',
        ui.line,
        active && ui.fill
      )}
    >
      {narrow ? (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{x.name}</span>
          <span
            className={cn(
              'flex min-w-0 items-center gap-1.5 text-[12px]',
              ui.xlight
            )}
          >
            <DistroLogo
              distro={c.distro}
              size={12}
            />
            <span className="truncate">{x.cluster}</span>
          </span>
        </span>
      ) : (
        <>
          <span className="flex w-[136px] shrink-0 flex-col">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate font-semibold">{x.name}</span>
              {x.global && <GlobeIcon className={cn('shrink-0', ui.xlight)} />}
            </span>
            <span className={cn('truncate text-[12px]', ui.xlight)}>
              {x.namespace}
            </span>
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2">
            <DistroLogo
              distro={c.distro}
              size={14}
            />
            <span className="truncate text-[12px]">{x.cluster}</span>
          </span>
          {full && (
            <span
              className={cn(
                'font-console-mono w-[200px] shrink-0 truncate text-[11px] transition-colors duration-300',
                fresh && x.global ? 'text-(--s-text)' : ui.light
              )}
            >
              {x.ref}@{x.folder}
            </span>
          )}
          {wide && (
            <span
              className={cn(
                'w-[88px] shrink-0 truncate text-[12px]',
                ui.xlight
              )}
            >
              {x.updated}
            </span>
          )}
        </>
      )}
      <span className="w-[108px] shrink-0">
        <StatusChip x={x} />
      </span>
    </button>
  )
}

/**
 * Side panel for the selected deployment, after the service and global
 * service sidecars (Sidecar headings: Targeting criteria, Distribution,
 * Tags), with the global service's rollout of the latest commit.
 */
function GlobalServicePanel({
  s,
  selected,
}: {
  s: DemoState
  selected: Service
}) {
  const c = clusterByName[selected.cluster]
  const done = s.started ? s.synced : 0
  const total = rolloutClusters.length
  const complete = done >= total
  return (
    <aside
      className={cn(
        'flex w-[260px] shrink-0 flex-col gap-3 overflow-y-auto border-l p-4',
        ui.line
      )}
    >
      <div className="flex min-w-0 items-start justify-between gap-2">
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-semibold">{selected.name}</span>
          <span className={cn('truncate text-[12px]', ui.xlight)}>
            {selected.namespace}
          </span>
        </span>
        <StatusChip x={selected} />
      </div>

      <Sidecar heading="Deployment">
        <Item heading="Cluster">
          <span className="flex min-w-0 items-center gap-1.5">
            <DistroLogo
              distro={c.distro}
              size={14}
            />
            <span className="truncate">{c.name}</span>
          </span>
        </Item>
        <Item heading="Repository">
          <span className="flex min-w-0 items-center gap-1.5">
            <GitHubLogo size={12} />
            <span className="truncate">acme/deployments</span>
          </span>
        </Item>
        <Item heading="Reference">
          <span className="font-console-mono truncate text-[11px]">
            {selected.ref}@{selected.folder}
          </span>
        </Item>
      </Sidecar>

      {selected.global ? (
        <Sidecar heading={`Global service: ${GLOBAL}`}>
          <Item heading="Distribution">
            <span>All</span>
          </Item>
          <Item heading="Tags">
            <Chip className="font-console-mono font-normal">{PROD_TAG}</Chip>
          </Item>
          <div className="flex flex-col gap-2 pt-1">
            <span className="flex items-center gap-1.5 text-[12px]">
              {complete ? <Check /> : s.started ? <Spinner /> : null}
              <span className={cn('truncate', complete && 'font-semibold')}>
                {complete
                  ? `${total} clusters on ${NEW_REF}`
                  : s.started
                    ? `Rolling out ${NEW_REF}`
                    : `${total} clusters targeted`}
              </span>
            </span>
            <span className={cn('truncate text-[12px]', ui.xlight)}>
              {COMMIT}
            </span>
            <div className="flex gap-1">
              {rolloutClusters.map((name, i) => (
                <span
                  key={name}
                  title={name}
                  className={cn(
                    'h-1.5 flex-1 rounded-full transition-colors duration-500',
                    i < done
                      ? 'bg-(--s-success-line)'
                      : s.started && i === done
                        ? 'bg-(--s-info-line)'
                        : 'bg-(--s-fill2)'
                  )}
                />
              ))}
            </div>
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {rolloutClusters.map((name) => {
                const rc = clusterByName[name]
                return (
                  <li
                    key={name}
                    className="flex min-w-0 items-center gap-2 text-[12px]"
                  >
                    <DistroLogo
                      distro={rc.distro}
                      size={12}
                    />
                    <span className="min-w-0 flex-1 truncate">{name}</span>
                    <span className={cn('shrink-0', ui.xlight)}>
                      {distroNames[rc.distro]}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </Sidecar>
      ) : (
        <Sidecar heading="Status">
          <Item heading="Components">
            <span>{selected.components}</span>
          </Item>
          <Item heading="Last updated">
            <span>{selected.updated}</span>
          </Item>
        </Sidecar>
      )}
    </aside>
  )
}

function Sidecar({
  heading,
  children,
}: React.PropsWithChildren<{ heading: string }>) {
  return (
    <section
      className={cn('flex flex-col gap-2.5 border p-3', radius.card, ui.line)}
    >
      <h3 className="m-0 truncate text-[12px] font-semibold">{heading}</h3>
      {children}
    </section>
  )
}

function Item({
  heading,
  children,
}: React.PropsWithChildren<{ heading: string }>) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className={cn('text-[11px]', ui.xlight)}>{heading}</span>
      <div className="flex min-w-0 text-[12px]">{children}</div>
    </div>
  )
}

/* ── Shared pieces ───────────────────────────────────────────────────── */

function Table({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'flex min-h-0 flex-1 flex-col overflow-y-auto border',
        radius.card,
        ui.line
      )}
    >
      {children}
    </div>
  )
}

function HeaderRow({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'sticky top-0 z-[1] flex shrink-0 items-center gap-3 border-b px-3 py-2 text-[12px] font-semibold',
        ui.line,
        ui.fill,
        ui.xlight
      )}
    >
      {children}
    </div>
  )
}

function Empty({ children }: React.PropsWithChildren) {
  return (
    <div className={cn('px-3 py-8 text-center text-[12px]', ui.xlight)}>
      {children}
    </div>
  )
}

/** The console's status sub-tabs: a label and a count chip. */
function SubTabs<K extends string>({
  items,
  active,
  onPick,
  wrap,
}: {
  items: {
    key: K
    label: string
    count: number
    tone: keyof typeof chipTones
  }[]
  active: K
  onPick: (key: K) => void
  wrap?: boolean
}) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-1',
        wrap ? 'flex-wrap' : 'min-w-0'
      )}
    >
      {items.map(({ key, label, count, tone }) => {
        const on = key === active
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            data-demo={`status-${key}`}
            onClick={() => onPick(key)}
            className={cn(
              'flex h-8 shrink-0 cursor-pointer items-center gap-1.5 px-2 text-[12px] whitespace-nowrap transition-colors',
              radius.inner,
              on
                ? cn(ui.fillTwo, 'font-semibold text-(--s-text)')
                : cn(ui.light, 'hover:bg-(--s-fill)')
            )}
          >
            {label}
            <Chip
              tone={count === 0 && tone !== 'neutral' ? 'neutral' : tone}
              className="min-w-[22px] justify-center px-1.5 tabular-nums"
            >
              {count}
            </Chip>
          </button>
        )
      })}
    </div>
  )
}

const distroFiles: Record<Distro, string> = {
  eks: 'eks',
  gke: 'gke',
  aks: 'aks',
  k3s: 'k3s',
  byok: 'k8s',
}

function DistroLogo({ distro, size = 14 }: { distro: Distro; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/distros/${distroFiles[distro]}.svg`}
      alt={distroNames[distro]}
      width={size}
      height={size}
      className="shrink-0"
    />
  )
}

/** DistroProviderIconFrame: the distro logo in a small framed tile. */
function DistroTile({ distro }: { distro: Distro }) {
  return (
    <span
      className={cn(
        'flex size-7 shrink-0 items-center justify-center border',
        radius.inner,
        ui.line,
        ui.fillTwo
      )}
    >
      <DistroLogo
        distro={distro}
        size={15}
      />
    </span>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <circle
        cx="7"
        cy="7"
        r="4.75"
      />
      <path d="m10.5 10.5 3.5 3.5" />
    </svg>
  )
}

function TagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={13}
      height={13}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M1.75 2.5v5l6.5 6.5 5.25-5.25-6.5-6.5h-5Z" />
      <circle
        cx="4.75"
        cy="5"
        r="1"
      />
    </svg>
  )
}

/** The console's GlobeIcon, marking a service that belongs to a global service. */
function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-label="Global service"
      role="img"
      className={className}
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
      />
      <path d="M1.75 8h12.5M8 1.75c1.75 1.9 2.6 4 2.6 6.25S9.75 12.35 8 14.25C6.25 12.35 5.4 10.25 5.4 8S6.25 3.65 8 1.75Z" />
    </svg>
  )
}
