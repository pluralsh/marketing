'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'

import { cn } from '@/utils/cn'

import {
  ArrowLeftIcon,
  CatalogIcon,
  CloseIcon,
  DropdownArrowIcon,
  FlowIcon,
  GearTrainIcon,
  GitPullIcon,
  KubernetesAltIcon,
  MonitorIcon,
  PrOpenIcon,
  StackIcon,
  WarningShieldIcon,
} from '../consoleIcons'
import { GitHubLogo } from '../integrationLogos'
import {
  actionButton,
  AgentAvatar,
  Check,
  Chip,
  doneButton,
  radius,
  type ShotTheme,
  Spinner,
  ui,
} from '../shotKit'
import { ConsoleWindow, type DemoStep, useConsoleDemo } from './ConsoleWindow'

/*
 * The self-service hero: the console's Self service area
 * (pluralsh/console js/console/src/components/self-service), simplified.
 * Toolbar tabs Service catalog / PR automations / Outstanding PRs; the
 * catalog grid (CatalogsGrid), a catalog's page with its PR automations
 * table (Catalog, PrAutomationsColumns: Automation name, Role,
 * Documentation, Repo, Create PR), the Create PR modal (CreatePrModal: a
 * Configuration step and a Branch step, then "Successfully created PR" with
 * View all PRs), and the PR queue (PrQueueColumns: PR Title, Status, Cluster,
 * Service, Created; Open is info, Merged is success).
 *
 * The script: a developer opens the Data stores catalog, clicks Create PR on
 * the Postgres database automation, names the database, creates the PR and
 * opens Outstanding PRs, where checks pass and the PR is ready to merge.
 * No ticket to the platform team.
 *
 * Data is illustrative (acme, staging, payments-db follows SelfServeSnippet
 * and PrAutomationShot). The PR details panel with checks and Merge is not a
 * console screen; it stands in for the PR on the Git provider.
 */

/* ── Data ────────────────────────────────────────────────────────────── */

type IconComp = (p: { size?: number; className?: string }) => React.ReactNode

function DatabaseIcon({
  size = 16,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
      className={className}
    >
      <ellipse
        cx="8"
        cy="3.5"
        rx="5"
        ry="1.8"
      />
      <path d="M3 3.5v9c0 1 2.2 1.8 5 1.8s5-.8 5-1.8v-9M3 8c0 1 2.2 1.8 5 1.8S13 9 13 8" />
    </svg>
  )
}

function GlobeIcon({
  size = 16,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="8"
        cy="8"
        r="6"
      />
      <path d="M2 8h12M8 2c1.7 1.8 2.5 3.8 2.5 6S9.7 12.2 8 14C6.3 12.2 5.5 10.2 5.5 8S6.3 3.8 8 2Z" />
    </svg>
  )
}

type Catalog = {
  id: string
  name: string
  author: string
  category: string
  description: string
  icon: IconComp
}

const catalogs: Catalog[] = [
  {
    id: 'data',
    name: 'Data stores',
    author: 'acme platform team',
    category: 'Data',
    description:
      'Postgres, Redis and S3 buckets with backups, alerts and secrets built in.',
    icon: DatabaseIcon,
  },
  {
    id: 'k8s',
    name: 'Cluster setup',
    author: 'acme platform team',
    category: 'Kubernetes',
    description: 'Node groups and cluster upgrades from approved templates.',
    icon: KubernetesAltIcon,
  },
  {
    id: 'svc',
    name: 'Service templates',
    author: 'acme platform team',
    category: 'Applications',
    description:
      'A new microservice with its Helm chart, CI and a staging to prod pipeline.',
    icon: StackIcon,
  },
  {
    id: 'net',
    name: 'Networking',
    author: 'acme network team',
    category: 'Networking',
    description: 'Ingress, DNS records and TLS certificates for a service.',
    icon: GlobeIcon,
  },
  {
    id: 'obs',
    name: 'Observability',
    author: 'acme SRE team',
    category: 'Monitoring',
    description: 'Dashboards and SLO alerts for any service you run.',
    icon: MonitorIcon,
  },
  {
    id: 'sec',
    name: 'Team access',
    author: 'acme security team',
    category: 'Security',
    description: 'Namespaces, RBAC and quotas for a new team.',
    icon: WarningShieldIcon,
  },
]

type Role = 'Service' | 'Cluster' | 'Pipeline' | 'Upgrade'

const roleIcons: Record<Role, IconComp> = {
  Service: StackIcon,
  Cluster: KubernetesAltIcon,
  Pipeline: FlowIcon,
  Upgrade: KubernetesAltIcon,
}

type FieldDef = {
  name: string
  label: string
  options?: string[]
  placeholder?: string
  hint?: string
}

type Vals = Record<string, string>

type Automation = {
  id: string
  catalog: string
  name: string
  role: Role
  cluster: string
  docs: string
  fields: FieldDef[]
  title: (v: Vals) => string
  service: (v: Vals) => string
}

const clusters = ['staging', 'prod-us-east', 'prod-eu-west']
const nameField = (placeholder: string, hint: string): FieldDef => ({
  name: 'name',
  label: 'Name',
  placeholder,
  hint,
})
const clusterField: FieldDef = {
  name: 'cluster',
  label: 'Cluster',
  options: clusters,
}

const automations: Automation[] = [
  {
    id: 'postgres',
    catalog: 'data',
    name: 'Postgres database',
    role: 'Service',
    cluster: 'staging',
    docs: 'RDS Postgres with backups and a connection secret',
    fields: [
      nameField('payments-db', 'Used for the database and its secret'),
      clusterField,
      { name: 'size', label: 'Size', options: ['small', 'medium', 'large'] },
      {
        name: 'team',
        label: 'Team',
        options: ['payments', 'checkout', 'search'],
      },
    ],
    title: (v) => `Add ${v.name} to ${v.cluster}`,
    service: (v) => v.name,
  },
  {
    id: 'redis',
    catalog: 'data',
    name: 'Redis cache',
    role: 'Service',
    cluster: 'staging',
    docs: 'ElastiCache Redis wired into a service',
    fields: [nameField('checkout-cache', 'Used for the cache'), clusterField],
    title: (v) => `Add ${v.name} Redis to ${v.cluster}`,
    service: (v) => v.name,
  },
  {
    id: 'bucket',
    catalog: 'data',
    name: 'S3 bucket',
    role: 'Service',
    cluster: 'prod-us-east',
    docs: 'Encrypted bucket with lifecycle rules',
    fields: [nameField('payments-exports', 'Bucket name'), clusterField],
    title: (v) => `Create ${v.name} bucket`,
    service: (v) => v.name,
  },
  {
    id: 'microservice',
    catalog: 'svc',
    name: 'New microservice',
    role: 'Pipeline',
    cluster: 'staging',
    docs: 'Repo, Helm chart, CI and a promotion pipeline',
    fields: [
      nameField('ledger-api', 'Service and repo name'),
      {
        name: 'team',
        label: 'Team',
        options: ['payments', 'checkout', 'search'],
      },
    ],
    title: (v) => `Scaffold ${v.name} for ${v.team}`,
    service: (v) => v.name,
  },
  {
    id: 'nodegroup',
    catalog: 'k8s',
    name: 'Add node group',
    role: 'Cluster',
    cluster: 'prod-us-east',
    docs: 'Managed node group from approved instance types',
    fields: [
      clusterField,
      {
        name: 'instance',
        label: 'Instance type',
        options: ['m6i.xlarge', 'm6i.2xlarge', 'c6i.xlarge'],
      },
    ],
    title: (v) => `Add ${v.instance} node group to ${v.cluster}`,
    service: () => '',
  },
  {
    id: 'upgrade',
    catalog: 'k8s',
    name: 'Upgrade EKS cluster',
    role: 'Upgrade',
    cluster: 'prod-us-east',
    docs: 'Control plane and add-ons in one PR',
    fields: [
      clusterField,
      { name: 'version', label: 'Version', options: ['1.30', '1.31'] },
    ],
    title: (v) => `Upgrade ${v.cluster} to Kubernetes ${v.version}`,
    service: () => '',
  },
  {
    id: 'ingress',
    catalog: 'net',
    name: 'Expose a service',
    role: 'Service',
    cluster: 'prod-us-east',
    docs: 'Ingress, DNS record and TLS certificate',
    fields: [nameField('payments-api', 'Service to expose'), clusterField],
    title: (v) => `Expose ${v.name} on ${v.cluster}`,
    service: (v) => v.name,
  },
  {
    id: 'dashboards',
    catalog: 'obs',
    name: 'Service dashboards',
    role: 'Service',
    cluster: 'prod-us-east',
    docs: 'Grafana dashboards and SLO alerts',
    fields: [nameField('payments-api', 'Service to monitor')],
    title: (v) => `Add dashboards for ${v.name}`,
    service: (v) => v.name,
  },
  {
    id: 'namespace',
    catalog: 'sec',
    name: 'Team namespace',
    role: 'Cluster',
    cluster: 'staging',
    docs: 'Namespace, RBAC and quotas for a team',
    fields: [
      {
        name: 'team',
        label: 'Team',
        options: ['payments', 'checkout', 'search'],
      },
      clusterField,
    ],
    title: (v) => `Add ${v.team} namespace to ${v.cluster}`,
    service: () => '',
  },
]

const REPO = 'acme/infra'

const checkNames = ['Terraform plan', 'Policy checks', 'Cost estimate']

type Pr = {
  id: string
  title: string
  merged?: boolean
  cluster: string
  service: string
  creator: string
  created: string
  branch: string
  automation: string
  /** The visitor's chosen repository; scripted PRs use REPO. */
  repo?: string
  /** How many checks have passed. */
  checks: number
}

const existingPrs: Pr[] = [
  {
    id: 'upgrade',
    title: 'Upgrade prod-us-east to Kubernetes 1.30',
    cluster: 'prod-us-east',
    service: '',
    creator: 'platform-team',
    created: '2h ago',
    branch: 'plrl/upgrade-prod-us-east',
    automation: 'Upgrade EKS cluster',
    checks: checkNames.length,
  },
  {
    id: 'payments-api',
    title: 'Add payments-api to staging',
    cluster: 'staging',
    service: 'payments-api',
    creator: 'payments-team',
    created: '5h ago',
    branch: 'plrl/payments-api',
    automation: 'New microservice',
    checks: checkNames.length,
  },
  {
    id: 'external-dns',
    title: 'Bump external-dns to v6.31.4',
    merged: true,
    cluster: 'prod-us-east',
    service: 'external-dns',
    creator: 'platform-team',
    created: '1d ago',
    branch: 'plrl/external-dns-6-31-4',
    automation: 'Service update',
    checks: checkNames.length,
  },
]

/* ── State and script ────────────────────────────────────────────────── */

type Tab = 'catalog' | 'automations' | 'prs'
type ModalStep = 'config' | 'review' | 'success'

type Modal = {
  automation: string
  step: ModalStep
  vals: Vals
  repo: string
  branch: string
  prId?: string
}

type DemoState = {
  tab: Tab
  catalog: string | null
  query: string
  permissions: boolean
  modal: Modal | null
  created: Pr[]
  merged: string[]
  selected: string | null
}

const initial: DemoState = {
  tab: 'catalog',
  catalog: null,
  query: '',
  permissions: false,
  modal: null,
  created: [],
  merged: [],
  selected: null,
}

const byId = (id: string) =>
  automations.find((a) => a.id === id) ?? automations[0]

function openModal(id: string): Modal {
  const a = byId(id)
  return {
    automation: id,
    step: 'config',
    vals: Object.fromEntries(
      a.fields.map((f) => [f.name, f.options?.[0] ?? ''])
    ),
    repo: REPO,
    branch: '',
  }
}

function toReview(m: Modal): Modal {
  const slug = (m.vals.name || byId(m.automation).title(m.vals))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  return { ...m, step: 'review', branch: `plrl/${slug}` }
}

function createPr(s: DemoState): DemoState {
  const m = s.modal
  if (!m) return s
  const a = byId(m.automation)
  const id = `new-${s.created.length + 1}`
  const pr: Pr = {
    id,
    title: a.title(m.vals),
    cluster: m.vals.cluster ?? a.cluster,
    service: a.service(m.vals),
    creator: 'you',
    created: 'just now',
    branch: m.branch,
    automation: a.name,
    repo: m.repo.trim() || REPO,
    checks: 0,
  }
  return {
    ...s,
    created: [pr, ...s.created],
    modal: { ...m, step: 'success', prId: id },
  }
}

function viewPrs(s: DemoState): DemoState {
  return {
    ...s,
    tab: 'prs',
    query: '',
    modal: null,
    selected: s.modal?.prId ?? s.selected,
  }
}

const script: DemoStep<DemoState>[] = [
  { ms: 2000, target: 'catalog-data' },
  { ms: 450, target: 'catalog-data', press: true },
  {
    ms: 1500,
    target: 'create-pr-postgres',
    apply: (s) => ({ ...s, catalog: 'data' }),
  },
  { ms: 450, target: 'create-pr-postgres', press: true },
  {
    ms: 1100,
    target: 'field-name',
    apply: (s) => ({ ...s, modal: openModal('postgres') }),
  },
  {
    ms: 1200,
    target: 'field-name',
    apply: (s) =>
      s.modal
        ? {
            ...s,
            modal: {
              ...s.modal,
              vals: { ...s.modal.vals, name: 'payments-db' },
            },
          }
        : s,
  },
  { ms: 800, target: 'modal-primary' },
  { ms: 450, target: 'modal-primary', press: true },
  {
    ms: 1700,
    target: 'modal-primary',
    apply: (s) => (s.modal ? { ...s, modal: toReview(s.modal) } : s),
  },
  { ms: 450, target: 'modal-primary', press: true },
  { ms: 1500, target: 'view-all-prs', apply: createPr },
  { ms: 450, target: 'view-all-prs', press: true },
  { ms: 5600, target: 'pr-checks', apply: viewPrs },
]

/* ── Small pieces ────────────────────────────────────────────────────── */

const btn =
  'inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-50'
const secondary = cn(
  btn,
  radius.inner,
  'border',
  ui.line,
  'hover:bg-(--s-fill)'
)
const primary = cn(btn, radius.inner, actionButton)

const prChip = 'w-[64px] justify-center'

function IconTile({
  icon: Icon,
  size = 28,
}: {
  icon: IconComp
  size?: number
}) {
  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        'flex shrink-0 items-center justify-center border',
        radius.inner,
        ui.line,
        ui.fillTwo
      )}
    >
      <Icon size={Math.round(size * 0.5)} />
    </span>
  )
}

function StatusChip({ merged }: { merged?: boolean }) {
  return (
    <Chip
      tone={merged ? 'success' : 'info'}
      className={prChip}
    >
      {merged ? 'Merged' : 'Open'}
    </Chip>
  )
}

function HeaderRow({
  cols,
  children,
}: React.PropsWithChildren<{ cols: string }>) {
  return (
    <div
      style={{ gridTemplateColumns: cols }}
      className={cn(
        'grid items-center gap-3 border-b px-4 py-2 text-[12px] font-semibold',
        ui.line,
        ui.fill,
        ui.light
      )}
    >
      {children}
    </div>
  )
}

function Empty({ children }: React.PropsWithChildren) {
  return (
    <div className={cn('px-4 py-10 text-center text-[12px]', ui.xlight)}>
      {children}
    </div>
  )
}

/* ── The window ──────────────────────────────────────────────────────── */

export function SelfServiceDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const { s, act, setS, width } = demo

  const full = width >= 960
  const mid = width >= 640

  // Checks run while the PR queue is open, one after another.
  useEffect(() => {
    if (s.tab !== 'prs') return
    const pr = s.created.find((p) => p.checks < checkNames.length)
    if (!pr) return
    const t = setTimeout(
      () =>
        setS((p) => ({
          ...p,
          created: p.created.map((x) =>
            x.id === pr.id ? { ...x, checks: x.checks + 1 } : x
          ),
        })),
      pr.checks === 0 ? 1100 : 750
    )
    return () => clearTimeout(t)
  }, [s.tab, s.created, setS])

  const catalog = catalogs.find((c) => c.id === s.catalog)
  const crumbs =
    s.tab === 'catalog'
      ? ['self service', 'service catalog', ...(catalog ? [catalog.name] : [])]
      : ['self service', s.tab === 'prs' ? 'outstanding prs' : 'pr automations']

  const onCreatePr = (id: string) =>
    act((p) => ({ ...p, modal: openModal(id) }))

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive self-service demo"
      section="self-service"
      crumbs={crumbs}
      height={600}
      className={className}
    >
      <div className="relative flex min-w-0 flex-1 flex-col">
        <Toolbar
          s={s}
          mid={mid}
          onTab={(tab) =>
            act((p) => ({
              ...p,
              tab,
              query: '',
              catalog: tab === 'catalog' ? null : p.catalog,
              permissions: false,
            }))
          }
          onQuery={(query) => act((p) => ({ ...p, query }))}
        />
        <div className="flex min-h-0 flex-1">
          {s.tab === 'catalog' && !catalog && (
            <CatalogGrid
              query={s.query}
              onOpen={(id) =>
                act((p) => ({
                  ...p,
                  catalog: id,
                  query: '',
                  permissions: false,
                }))
              }
            />
          )}
          {s.tab === 'catalog' && catalog && (
            <CatalogPage
              catalog={catalog}
              full={full}
              mid={mid}
              permissions={s.permissions}
              onBack={() => act((p) => ({ ...p, catalog: null }))}
              onPermissions={() =>
                act((p) => ({ ...p, permissions: !p.permissions }))
              }
              onCreatePr={onCreatePr}
            />
          )}
          {s.tab === 'automations' && (
            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4">
              <AutomationsTable
                list={automations.filter((a) =>
                  matches(s.query, [a.name, a.docs, a.role])
                )}
                full={full}
                mid={mid}
                onCreatePr={onCreatePr}
                empty="There are no PR automations matching your search."
              />
            </div>
          )}
          {s.tab === 'prs' && (
            <PrQueue
              s={s}
              full={full}
              mid={mid}
              onSelect={(selected) => act((p) => ({ ...p, selected }))}
              onMerge={(id) =>
                act((p) => ({ ...p, merged: [...p.merged, id] }))
              }
            />
          )}
        </div>
        <AnimatePresence>
          {s.modal && (
            <CreatePrModal
              key="modal"
              modal={s.modal}
              mid={mid}
              onChange={(modal) => act((p) => ({ ...p, modal }))}
              onClose={() => act((p) => ({ ...p, modal: null }))}
              onCreate={() => act(createPr)}
              onViewPrs={() => act(viewPrs)}
            />
          )}
        </AnimatePresence>
      </div>
    </ConsoleWindow>
  )
}

function matches(query: string, fields: string[]) {
  const q = query.trim().toLowerCase()
  return !q || fields.some((f) => f.toLowerCase().includes(q))
}

/* ── Toolbar ─────────────────────────────────────────────────────────── */

const tabs: { id: Tab; label: string; short: string }[] = [
  { id: 'catalog', label: 'Service catalog', short: 'Catalog' },
  { id: 'automations', label: 'PR automations', short: 'Automations' },
  { id: 'prs', label: 'Outstanding PRs', short: 'PRs' },
]

const placeholders: Record<Tab, string> = {
  catalog: 'Search catalogs',
  automations: 'Search PR automations',
  prs: 'Search PRs',
}

function Toolbar({
  s,
  mid,
  onTab,
  onQuery,
}: {
  s: DemoState
  mid: boolean
  onTab: (tab: Tab) => void
  onQuery: (q: string) => void
}) {
  const showSearch = mid && !(s.tab === 'catalog' && s.catalog)
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-3 border-b px-4',
        ui.line
      )}
    >
      <div
        role="tablist"
        className="flex h-full min-w-0 items-stretch gap-1"
      >
        {tabs.map((t) => {
          const active = s.tab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onTab(t.id)}
              className={cn(
                'relative flex shrink-0 cursor-pointer items-center px-2.5 text-[13px] whitespace-nowrap transition-colors',
                active ? 'font-semibold text-(--s-text)' : ui.xlight,
                !active && 'hover:text-(--s-light)'
              )}
            >
              {mid ? t.label : t.short}
              {active && (
                <motion.span
                  layoutId="ss-tab"
                  className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[#747AF6]"
                />
              )}
            </button>
          )
        })}
      </div>
      {showSearch && (
        <label
          className={cn(
            'ml-auto flex h-8 w-[200px] min-w-0 items-center gap-2 border px-2.5',
            radius.inner,
            ui.line,
            'bg-(--s-well)'
          )}
        >
          <SearchIcon />
          <input
            value={s.query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={placeholders[s.tab]}
            aria-label={placeholders[s.tab]}
            className="min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:text-(--s-faint)"
          />
        </label>
      )}
    </div>
  )
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={cn('shrink-0', ui.xlight)}
    >
      <circle
        cx="7"
        cy="7"
        r="4.5"
      />
      <path d="m10.5 10.5 3.5 3.5" />
    </svg>
  )
}

/* ── Service catalog ─────────────────────────────────────────────────── */

function CatalogGrid({
  query,
  onOpen,
}: {
  query: string
  onOpen: (id: string) => void
}) {
  const list = catalogs.filter((c) =>
    matches(query, [c.name, c.description, c.category])
  )
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <div className="flex flex-col gap-0.5">
        <span className="text-[15px] font-semibold">Service catalog</span>
        <span className={cn('text-[12px] leading-snug', ui.light)}>
          Browse catalogs of PR automations to provision infrastructure and
          services on demand.
        </span>
      </div>
      {list.length === 0 ? (
        <Empty>There are no results with these filters.</Empty>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
          {list.map((c) => (
            <button
              key={c.id}
              type="button"
              data-demo={`catalog-${c.id}`}
              onClick={() => onOpen(c.id)}
              className={cn(
                'flex min-w-0 cursor-pointer flex-col gap-2.5 border p-3.5 text-left transition-colors hover:border-(--s-line-strong) hover:bg-(--s-fill)',
                radius.card,
                ui.line
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <IconTile
                  icon={c.icon}
                  size={32}
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{c.name}</span>
                  <span className={cn('truncate text-[12px]', ui.xlight)}>
                    by {c.author}
                  </span>
                </span>
              </span>
              <span
                className={cn(
                  'line-clamp-2 min-h-[2.8em] text-[12px] leading-snug',
                  ui.light
                )}
              >
                {c.description}
              </span>
              <Chip className="self-start">{c.category}</Chip>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function CatalogPage({
  catalog,
  full,
  mid,
  permissions,
  onBack,
  onPermissions,
  onCreatePr,
}: {
  catalog: Catalog
  full: boolean
  mid: boolean
  permissions: boolean
  onBack: () => void
  onPermissions: () => void
  onCreatePr: (id: string) => void
}) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 gap-4 overflow-y-auto p-4">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <div
          className={cn(
            'flex min-w-0 items-center gap-3 border-b pb-4',
            ui.line
          )}
        >
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to service catalog"
            className={cn(
              'flex size-8 shrink-0 cursor-pointer items-center justify-center border hover:bg-(--s-fill)',
              radius.inner,
              ui.line
            )}
          >
            <ArrowLeftIcon size={12} />
          </button>
          <IconTile
            icon={catalog.icon}
            size={32}
          />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[15px] font-semibold">
              {catalog.name}
            </span>
            <span className={cn('truncate text-[12px]', ui.light)}>
              {catalog.description}
            </span>
          </span>
          {mid && (
            <button
              type="button"
              aria-expanded={permissions}
              onClick={onPermissions}
              className={secondary}
            >
              Permissions
            </button>
          )}
        </div>
        <AnimatePresence initial={false}>
          {permissions && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                'flex flex-col gap-2 border p-3 text-[12px]',
                radius.card,
                ui.line,
                ui.fill
              )}
            >
              <span className="font-semibold">
                Catalog permissions - {catalog.name}
              </span>
              {[
                ['Create PRs', 'developers'],
                ['Write', 'platform-team'],
              ].map(([k, v]) => (
                <span
                  key={k}
                  className="flex items-center gap-3"
                >
                  <span className={cn('w-20 shrink-0', ui.xlight)}>{k}</span>
                  <Chip>{v}</Chip>
                </span>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <AutomationsTable
          list={automations.filter((a) => a.catalog === catalog.id)}
          full={full}
          mid={mid}
          onCreatePr={onCreatePr}
          empty="No PR automations found."
        />
      </div>
      {full && (
        <div
          className={cn(
            'flex h-fit w-[200px] shrink-0 flex-col gap-4 border p-4 text-[12px]',
            radius.card,
            ui.line
          )}
        >
          <div className="flex flex-col gap-1">
            <span className={cn('font-semibold', ui.xlight)}>Author</span>
            <span>{catalog.author}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className={cn('font-semibold', ui.xlight)}>Category</span>
            <Chip className="self-start">{catalog.category}</Chip>
          </div>
        </div>
      )}
    </div>
  )
}

/* ── PR automations ──────────────────────────────────────────────────── */

function AutomationsTable({
  list,
  full,
  mid,
  onCreatePr,
  empty,
}: {
  list: Automation[]
  full: boolean
  mid: boolean
  onCreatePr: (id: string) => void
  empty: string
}) {
  const cols = full
    ? 'minmax(0,1.3fr) minmax(0,1fr) minmax(0,1.6fr) minmax(0,0.8fr) auto'
    : 'minmax(0,1.4fr) minmax(0,1fr) auto'
  return (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      {mid && (
        <HeaderRow cols={cols}>
          <span>Automation name</span>
          <span>Role</span>
          {full && <span>Documentation</span>}
          {full && <span>Repo</span>}
          <span className="w-[92px]" />
        </HeaderRow>
      )}
      {list.length === 0 && <Empty>{empty}</Empty>}
      {list.map((a) => {
        const RoleIcon = roleIcons[a.role]
        const create = (
          <button
            type="button"
            data-demo={`create-pr-${a.id}`}
            onClick={() => onCreatePr(a.id)}
            className={cn(secondary, 'w-[92px] px-2')}
          >
            <PrOpenIcon size={12} />
            Create PR
          </button>
        )
        const name = (
          <span className="flex min-w-0 items-center gap-2">
            <span className={cn('flex shrink-0', ui.xlight)}>
              <GitPullIcon size={14} />
            </span>
            <span className="truncate font-semibold">{a.name}</span>
          </span>
        )
        if (!mid)
          return (
            <div
              key={a.id}
              className={cn(
                'flex items-center gap-3 border-b px-3 py-2.5 last:border-b-0',
                ui.line
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                {name}
                <span
                  className={cn('truncate pl-[22px] text-[12px]', ui.xlight)}
                >
                  {a.role} on {a.cluster}
                </span>
              </span>
              {create}
            </div>
          )
        return (
          <div
            key={a.id}
            style={{ gridTemplateColumns: cols }}
            className={cn(
              'grid items-center gap-3 border-b px-4 py-2.5 last:border-b-0',
              ui.line
            )}
          >
            {name}
            <span className="flex min-w-0 items-center gap-2">
              <IconTile
                icon={RoleIcon}
                size={26}
              />
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate">{a.role}</span>
                <span className="truncate text-[12px] text-(--s-action)">
                  {a.cluster}
                </span>
              </span>
            </span>
            {full && (
              <span className={cn('truncate text-[12px]', ui.light)}>
                {a.docs}
              </span>
            )}
            {full && (
              <span
                className={cn(
                  'font-console-mono truncate text-[11px]',
                  ui.light
                )}
              >
                {REPO}
              </span>
            )}
            {create}
          </div>
        )
      })}
    </div>
  )
}

/* ── Create PR modal ─────────────────────────────────────────────────── */

const steps: { key: ModalStep; title: string; icon: IconComp }[] = [
  { key: 'config', title: 'Configuration', icon: GearTrainIcon },
  { key: 'review', title: 'Branch', icon: GitPullIcon },
]

function CreatePrModal({
  modal,
  mid,
  onChange,
  onClose,
  onCreate,
  onViewPrs,
}: {
  modal: Modal
  mid: boolean
  onChange: (m: Modal) => void
  onClose: () => void
  onCreate: () => void
  onViewPrs: () => void
}) {
  const a = byId(modal.automation)
  const configValid = a.fields.every((f) => modal.vals[f.name]?.trim())
  const reviewValid = !!modal.repo.trim() && !!modal.branch.trim()

  const submit = () => {
    if (modal.step === 'config' && configValid) onChange(toReview(modal))
    else if (modal.step === 'review' && reviewValid) onCreate()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'absolute inset-0 z-10 flex items-center justify-center bg-(--s-stage)/70',
        mid ? 'p-6' : 'p-2'
      )}
    >
      <motion.form
        role="dialog"
        aria-label="Create PR"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 8 }}
        transition={{ duration: 0.25 }}
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className={cn(
          'flex max-h-full w-full max-w-[520px] min-w-0 flex-col overflow-hidden border shadow-(--s-glow)',
          radius.card,
          ui.card
        )}
      >
        <div
          className={cn(
            'flex shrink-0 items-center gap-3 border-b px-4 py-3',
            ui.line
          )}
        >
          <span className="min-w-0 flex-1 truncate font-semibold">
            {modal.step === 'success'
              ? 'Successfully created PR'
              : mid
                ? `Pull request configuration for ${a.name}`
                : a.name}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={cn(
              'flex size-6 shrink-0 cursor-pointer items-center justify-center hover:bg-(--s-fill)',
              radius.inner,
              ui.xlight
            )}
          >
            <CloseIcon size={12} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
          {modal.step !== 'success' && <Stepper step={modal.step} />}
          {modal.step === 'config' && (
            <ConfigStep
              a={a}
              modal={modal}
              onChange={onChange}
            />
          )}
          {modal.step === 'review' && (
            <ReviewStep
              modal={modal}
              onChange={onChange}
            />
          )}
          {modal.step === 'success' && (
            <div className="flex flex-col gap-1">
              <span className="font-semibold">Title:</span>
              <span className={ui.light}>{a.title(modal.vals)}</span>
              <span
                className={cn(
                  'mt-3 flex items-center gap-2 text-[12px]',
                  ui.xlight
                )}
              >
                <AgentAvatar size={16} />
                <span className="min-w-0 truncate">
                  Opened by Plural in {modal.repo}
                </span>
              </span>
            </div>
          )}
        </div>

        <div
          className={cn(
            'flex shrink-0 items-center justify-between gap-2 border-t px-4 py-3',
            ui.line
          )}
        >
          <button
            type="button"
            onClick={onClose}
            className={secondary}
          >
            {modal.step === 'success' ? 'Close' : 'Cancel'}
          </button>
          <span className="flex min-w-0 items-center gap-2">
            {modal.step === 'review' && mid && (
              <button
                type="button"
                onClick={() => onChange({ ...modal, step: 'config' })}
                className={secondary}
              >
                Back
              </button>
            )}
            {modal.step === 'success' ? (
              <button
                type="button"
                data-demo="view-all-prs"
                onClick={onViewPrs}
                className={primary}
              >
                View all PRs
              </button>
            ) : (
              <button
                type="submit"
                data-demo="modal-primary"
                disabled={modal.step === 'config' ? !configValid : !reviewValid}
                className={primary}
              >
                {modal.step === 'config' ? 'Next step' : 'Create'}
              </button>
            )}
          </span>
        </div>
      </motion.form>
    </motion.div>
  )
}

function Stepper({ step }: { step: ModalStep }) {
  const index = steps.findIndex((x) => x.key === step)
  return (
    <ol
      aria-label={`Step ${index + 1} of ${steps.length}`}
      className="m-0 flex list-none items-center gap-2 p-0"
    >
      {steps.map((x, i) => {
        const done = i < index
        const current = i === index
        const Icon = x.icon
        return (
          <li
            key={x.key}
            className={cn(
              'flex min-w-0 items-center gap-2',
              i < steps.length - 1 && 'flex-1'
            )}
          >
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full border',
                done
                  ? 'border-(--s-success-line) bg-(--s-success-bg)'
                  : current
                    ? 'border-(--s-action-line) bg-(--s-action-bg) text-(--s-action)'
                    : cn('border-(--s-line-strong)', ui.xlight)
              )}
            >
              {done ? <Check className="size-3" /> : <Icon size={11} />}
            </span>
            <span
              className={cn(
                'text-[12px] whitespace-nowrap',
                current ? 'font-semibold' : ui.xlight
              )}
            >
              {x.title}
            </span>
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="h-px min-w-3 flex-1 bg-(--s-line-strong)"
              />
            )}
          </li>
        )
      })}
    </ol>
  )
}

const inputClass = cn(
  'h-8 w-full min-w-0 border px-2.5 text-[12px] outline-none focus:border-(--s-action-line)',
  radius.inner,
  ui.line,
  'bg-(--s-well) text-(--s-text) placeholder:text-(--s-faint)'
)

function FormField({
  label,
  hint,
  children,
}: React.PropsWithChildren<{ label: string; hint?: string }>) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5">
      <span className="flex items-center justify-between gap-2 text-[12px]">
        <span className="font-semibold">{label}</span>
        <span className={ui.xlight}>Required</span>
      </span>
      {children}
      {hint && (
        <span className={cn('text-[12px] leading-snug', ui.xlight)}>
          {hint}
        </span>
      )}
    </label>
  )
}

function ConfigStep({
  a,
  modal,
  onChange,
}: {
  a: Automation
  modal: Modal
  onChange: (m: Modal) => void
}) {
  const set = (name: string, value: string) =>
    onChange({ ...modal, vals: { ...modal.vals, [name]: value } })
  return (
    <div className="flex flex-col gap-3.5">
      <span className={ui.light}>
        Provide some basic configuration for this PR:
      </span>
      {a.fields.map((f) => (
        <FormField
          key={f.name}
          label={f.label}
          hint={f.hint}
        >
          {f.options ? (
            <span className="relative flex">
              <select
                value={modal.vals[f.name]}
                onChange={(e) => set(f.name, e.target.value)}
                className={cn(
                  inputClass,
                  'cursor-pointer appearance-none pr-7'
                )}
              >
                {f.options.map((o) => (
                  <option
                    key={o}
                    value={o}
                  >
                    {o}
                  </option>
                ))}
              </select>
              <DropdownArrowIcon
                size={10}
                className={cn(
                  'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2',
                  ui.xlight
                )}
              />
            </span>
          ) : (
            <input
              data-demo={f.name === 'name' ? 'field-name' : undefined}
              value={modal.vals[f.name]}
              onChange={(e) => set(f.name, e.target.value)}
              placeholder={`e.g. ${f.placeholder}`}
              className={cn(inputClass, 'font-console-mono')}
            />
          )}
        </FormField>
      ))}
    </div>
  )
}

function ReviewStep({
  modal,
  onChange,
}: {
  modal: Modal
  onChange: (m: Modal) => void
}) {
  const json = JSON.stringify(modal.vals, undefined, 2)
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold">Configuration review</span>
        <pre
          className={cn(
            'font-console-mono m-0 overflow-x-auto border px-3 py-2 text-[11px] leading-[1.6]',
            radius.inner,
            ui.line,
            'bg-(--s-well)',
            ui.light
          )}
        >
          {json}
        </pre>
      </div>
      <FormField
        label="Repository"
        hint="Repository slug, i.e. username/infra-repo."
      >
        <input
          value={modal.repo}
          onChange={(e) => onChange({ ...modal, repo: e.target.value })}
          className={cn(inputClass, 'font-console-mono')}
        />
      </FormField>
      <FormField
        label="Branch"
        hint="Pull request source branch name. Avoid using existing branches."
      >
        <input
          value={modal.branch}
          onChange={(e) => onChange({ ...modal, branch: e.target.value })}
          className={cn(inputClass, 'font-console-mono')}
        />
      </FormField>
    </div>
  )
}

/* ── Outstanding PRs ─────────────────────────────────────────────────── */

function PrQueue({
  s,
  full,
  mid,
  onSelect,
  onMerge,
}: {
  s: DemoState
  full: boolean
  mid: boolean
  onSelect: (id: string) => void
  onMerge: (id: string) => void
}) {
  const all = [...s.created, ...existingPrs].map((p) => ({
    ...p,
    merged: p.merged || s.merged.includes(p.id),
  }))
  const list = all.filter((p) =>
    matches(s.query, [p.title, p.cluster, p.service, p.creator])
  )
  const selected = all.find((p) => p.id === s.selected) ?? all[0]
  const fresh = new Set(s.created.map((p) => p.id))

  const details = (
    <PrDetails
      pr={selected}
      onMerge={() => onMerge(selected.id)}
    />
  )

  const cols = full
    ? 'minmax(0,1fr) 64px minmax(0,0.5fr) minmax(0,0.5fr) 64px'
    : 'minmax(0,1fr) 64px minmax(0,0.45fr) 64px'

  const table = (
    <div className={cn('overflow-hidden border', radius.card, ui.line)}>
      {mid && (
        <HeaderRow cols={cols}>
          <span>PR Title</span>
          <span>Status</span>
          <span>Cluster</span>
          {full && <span>Service</span>}
          <span>Created</span>
        </HeaderRow>
      )}
      {list.length === 0 && <Empty>No pull requests found.</Empty>}
      <AnimatePresence initial={false}>
        {list.map((p) => {
          const active = p.id === selected.id
          return (
            <motion.button
              key={p.id}
              type="button"
              layout="position"
              initial={fresh.has(p.id) ? { opacity: 0, y: -6 } : false}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => onSelect(p.id)}
              aria-pressed={active}
              style={mid ? { gridTemplateColumns: cols } : undefined}
              className={cn(
                'w-full cursor-pointer items-center gap-3 border-b px-4 py-2.5 text-left text-[12px] transition-colors last:border-b-0 hover:bg-(--s-fill)',
                mid ? 'grid' : 'flex',
                ui.line,
                active && ui.fillTwo
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className={cn('flex shrink-0', ui.xlight)}>
                  <PrOpenIcon size={13} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-[13px]">{p.title}</span>
                  {!mid && (
                    <span className={cn('truncate', ui.xlight)}>
                      {p.cluster}, {p.created}
                    </span>
                  )}
                </span>
              </span>
              <StatusChip merged={p.merged} />
              {mid && (
                <span className="truncate text-(--s-action)">{p.cluster}</span>
              )}
              {full && (
                <span className={cn('truncate', p.service ? '' : ui.xlight)}>
                  {p.service || '-'}
                </span>
              )}
              {mid && (
                <span className={cn('truncate', ui.xlight)}>{p.created}</span>
              )}
            </motion.button>
          )
        })}
      </AnimatePresence>
    </div>
  )

  if (full)
    return (
      <>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4">
          {table}
        </div>
        <div
          className={cn(
            'flex w-[300px] shrink-0 flex-col overflow-y-auto border-l',
            ui.line
          )}
        >
          {details}
        </div>
      </>
    )

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <div
        className={cn('shrink-0 overflow-hidden border', radius.card, ui.line)}
      >
        {details}
      </div>
      {table}
    </div>
  )
}

function PrDetails({ pr, onMerge }: { pr: Pr; onMerge: () => void }) {
  const done = pr.checks >= checkNames.length
  const status = pr.merged
    ? `Merged, syncing to ${pr.cluster}`
    : done
      ? 'Ready to merge'
      : 'Running checks'
  return (
    <div className="flex flex-col">
      <div className={cn('flex flex-col gap-2 border-b px-4 py-3', ui.line)}>
        <span className="flex items-start gap-2.5">
          <span className="min-w-0 flex-1 leading-snug font-semibold">
            {pr.title}
          </span>
          <StatusChip merged={pr.merged} />
        </span>
        <span
          className={cn(
            'flex min-w-0 items-center gap-1.5 text-[12px]',
            ui.xlight
          )}
        >
          <AgentAvatar size={14} />
          <span className="truncate">Opened by Plural for {pr.creator}</span>
        </span>
      </div>
      <dl className="m-0 flex flex-col gap-2 px-4 py-3 text-[12px]">
        {[
          [
            'Repository',
            <span
              key="r"
              className="flex min-w-0 items-center gap-1.5"
            >
              <GitHubLogo
                size={12}
                className="shrink-0"
              />
              <span className="truncate">{pr.repo ?? REPO}</span>
            </span>,
          ],
          [
            'Branch',
            <span
              key="b"
              className="font-console-mono truncate text-[11px]"
            >
              {pr.branch}
            </span>,
          ],
          [
            'Automation',
            <span
              key="a"
              className="flex min-w-0 items-center gap-1.5"
            >
              <CatalogIcon
                size={12}
                className="shrink-0"
              />
              <span className="truncate">{pr.automation}</span>
            </span>,
          ],
        ].map(([k, v]) => (
          <div
            key={k as string}
            className="flex min-w-0 items-center gap-3"
          >
            <dt className={cn('w-[76px] shrink-0', ui.xlight)}>{k}</dt>
            <dd className="m-0 flex min-w-0 flex-1">{v}</dd>
          </div>
        ))}
      </dl>
      <div
        data-demo="pr-checks"
        className={cn('flex flex-col gap-2 border-t px-4 py-3', ui.line)}
      >
        <span className="text-[12px] font-semibold">Checks</span>
        {checkNames.map((name, i) => {
          const passed = i < pr.checks
          return (
            <span
              key={name}
              className="flex items-center gap-2.5 text-[12px]"
            >
              <span className="flex w-3.5 shrink-0 justify-center">
                {passed ? <Check /> : <Spinner />}
              </span>
              <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
                {name}
              </span>
              <span className={ui.xlight}>
                {passed ? 'Passed' : i === pr.checks ? 'Running' : 'Queued'}
              </span>
            </span>
          )
        })}
      </div>
      <div
        className={cn(
          'flex min-h-12 items-center justify-between gap-3 border-t px-4 py-2.5 text-[12px]',
          ui.line
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="flex shrink-0">
            {done ? <Check /> : <Spinner />}
          </span>
          <span className={cn('truncate', done ? 'font-semibold' : ui.xlight)}>
            {status}
          </span>
        </span>
        <button
          type="button"
          onClick={onMerge}
          disabled={!done || pr.merged}
          className={cn(
            btn,
            radius.inner,
            pr.merged ? cn(doneButton, 'disabled:opacity-100') : actionButton
          )}
        >
          {pr.merged && <Check />}
          {pr.merged ? 'Merged' : 'Merge'}
        </button>
      </div>
    </div>
  )
}
