'use client'

import { AnimatePresence, motion } from 'motion/react'
import { useEffect } from 'react'

import { cn } from '@/utils/cn'

import {
  AiSparkleOutlineIcon,
  ArrowLeftIcon,
  CloseIcon,
  DropdownArrowIcon,
  InfoIcon,
  PrOpenIcon,
  WorkbenchIcon,
} from '../consoleIcons'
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
 * The Security & Compliance hero: the console's Security area
 * (pluralsh/console js/console/src/components/security), simplified. Its
 * sidebar (Security overview, Policies, Gatekeeper, Vulnerability reports,
 * Compliance reports), the overview's compliance charts and cluster treemap,
 * the Gatekeeper constraints table with a constraint's details and affected
 * resources, the vulnerability reports table with grade subtabs, a report's
 * CVE table with bulk select, and the "Fix vulnerability" modal that sends
 * the fix to a workbench. Every control works; until the visitor touches
 * it, a script opens the critical CVE on payments-api, approves the fix and
 * shows the report's grade drop from F to D. See docs/product-shots.md.
 *
 * Data is illustrative: cluster, image, policy and CVE names are made up
 * (the CVE IDs are not real advisories). Policies and CVEs follow the
 * PolicyViolationsShot, RecommendedActionShot and VulnerabilitiesShot rows.
 * The banner after "Approve fix" (PR #248 merged and rescanned) is not a
 * console view: in the console the fix continues in the workbench.
 */

/* ── Vulnerability data ──────────────────────────────────────────────── */

type Severity = 'Critical' | 'High' | 'Medium' | 'Low'
type Grade = 'A' | 'B' | 'C' | 'D' | 'F'

type Cve = {
  id: string
  severity: Severity
  pkg: string
  installed: string
  fixed: string
  title: string
  description: string
  score: number
}

type Report = {
  id: string
  image: string
  namespace: string
  service: string
  cves: Cve[]
}

const CRITICAL_ID = 'CVE-2026-10431'

const cve = (
  id: string,
  severity: Severity,
  pkg: string,
  installed: string,
  fixed: string,
  title: string,
  score: number,
  description = 'A crafted input can make the library read past the end of a buffer.'
): Cve => ({ id, severity, pkg, installed, fixed, title, description, score })

const reports: Report[] = [
  {
    id: 'payments',
    image: 'ghcr.io/acme/payments-api:2.4.1',
    namespace: 'payments',
    service: 'payments-api',
    cves: [
      cve(
        CRITICAL_ID,
        'Critical',
        'openssl',
        '3.0.13',
        '3.0.16',
        'openssl: remote code execution in X.509 name checks',
        9.8,
        'A certificate with a crafted name constraint can overflow a buffer during verification, letting a remote peer run code in the process.'
      ),
      cve(
        'CVE-2026-08817',
        'High',
        'libcurl',
        '8.5.0',
        '8.9.1',
        'curl: use after free in HTTP/2 push headers',
        7.5
      ),
      cve(
        'CVE-2026-07702',
        'Medium',
        'zlib',
        '1.3',
        '1.3.1',
        'zlib: heap over-read in inflateGetHeader',
        5.3
      ),
      cve(
        'CVE-2026-05519',
        'Low',
        'busybox',
        '1.36.1',
        '1.37.0',
        'busybox: awk crashes on a malformed regex',
        3.3
      ),
    ],
  },
  {
    id: 'checkout',
    image: 'ghcr.io/acme/checkout-web:1.18.0',
    namespace: 'checkout',
    service: 'checkout-web',
    cves: [
      cve(
        'CVE-2026-09114',
        'High',
        'nghttp2',
        '1.59.0',
        '1.61.0',
        'nghttp2: CONTINUATION frames exhaust memory',
        7.5
      ),
      cve(
        'CVE-2026-06630',
        'High',
        'glibc',
        '2.36',
        '2.36-9',
        'glibc: stack overflow in iconv',
        7.3
      ),
      cve(
        'CVE-2026-04482',
        'Medium',
        'expat',
        '2.5.0',
        '2.6.2',
        'expat: quadratic parsing of large tokens',
        5.9
      ),
      cve(
        'CVE-2026-03307',
        'Low',
        'ncurses',
        '6.4',
        '6.4-4',
        'ncurses: out-of-bounds read in terminfo',
        3.1
      ),
    ],
  },
  {
    id: 'ledger',
    image: 'ghcr.io/acme/ledger-worker:0.9.3',
    namespace: 'payments',
    service: 'ledger-worker',
    cves: [
      cve(
        'CVE-2026-07702',
        'Medium',
        'zlib',
        '1.3',
        '1.3.1',
        'zlib: heap over-read in inflateGetHeader',
        5.3
      ),
      cve(
        'CVE-2026-05961',
        'Medium',
        'sqlite',
        '3.44.0',
        '3.45.1',
        'sqlite: integer overflow in json_valid',
        5.5
      ),
      cve(
        'CVE-2026-02218',
        'Low',
        'tar',
        '1.34',
        '1.35',
        'tar: crafted archive crashes the extractor',
        3.3
      ),
    ],
  },
  {
    id: 'redis',
    image: 'docker.io/library/redis:7.2.4',
    namespace: 'payments',
    service: 'payments-redis',
    cves: [
      cve(
        'CVE-2026-06015',
        'Medium',
        'gosu',
        '1.16',
        '1.17',
        'gosu: built with a vulnerable Go stdlib',
        5.0
      ),
      cve(
        'CVE-2026-01874',
        'Low',
        'util-linux',
        '2.38.1',
        '2.38.1-5',
        'util-linux: wall leaks escape sequences',
        2.8
      ),
    ],
  },
  {
    id: 'ingress',
    image: 'registry.k8s.io/ingress-nginx/controller:v1.11.2',
    namespace: 'ingress-nginx',
    service: 'ingress-nginx',
    cves: [
      cve(
        'CVE-2026-02950',
        'Low',
        'c-ares',
        '1.27.0',
        '1.28.1',
        'c-ares: read past buffer in config parsing',
        3.7
      ),
    ],
  },
  {
    id: 'auth',
    image: 'ghcr.io/acme/auth-gateway:3.1.0',
    namespace: 'auth',
    service: 'auth-gateway',
    cves: [],
  },
  {
    id: 'node-exporter',
    image: 'quay.io/prometheus/node-exporter:v1.8.1',
    namespace: 'monitoring',
    service: 'monitoring',
    cves: [],
  },
]

const severityOrder: Severity[] = ['Critical', 'High', 'Medium', 'Low']

// Console chip severities (vulnSeverityToChipSeverity, gradeToSeverityMap).
// The shot kit has no separate critical tone, so critical shares danger.
const severityTone = {
  Critical: 'danger',
  High: 'danger',
  Medium: 'warning',
  Low: 'success',
} as const

const gradeTone = {
  All: 'neutral',
  A: 'success',
  B: 'neutral',
  C: 'warning',
  D: 'danger',
  F: 'danger',
} as const

const grades: Grade[] = ['A', 'B', 'C', 'D', 'F']

/** Fixes are per report: the same CVE can appear in several images. */
const fixKey = (report: string, cve: string) => `${report}/${cve}`

function liveCves(report: Report, fixed: string[]) {
  return report.cves.filter((c) => !fixed.includes(fixKey(report.id, c.id)))
}

function summaryOf(cves: Cve[]) {
  return severityOrder.map(
    (sev) => cves.filter((c) => c.severity === sev).length
  )
}

/** VulnReportsTableCols ColGrade: the worst severity decides the grade. */
function gradeOf(cves: Cve[]): Grade {
  const [critical, high, medium, low] = summaryOf(cves)
  if (critical) return 'F'
  if (high) return 'D'
  if (medium) return 'C'
  if (low) return 'B'
  return 'A'
}

/* ── Gatekeeper data ─────────────────────────────────────────────────── */

type Violation = {
  name: string
  namespace: string
  kind: string
  message: string
}

type Constraint = {
  id: string
  name: string
  cluster: string
  kind: string
  updated: string
  description: string
  recommendation: string
  violations: Violation[]
}

const pspApps: [string, string][] = [
  ['payments-api', 'payments'],
  ['checkout-web', 'checkout'],
  ['ledger-worker', 'payments'],
  ['fraud-scorer', 'risk'],
  ['notifications', 'messaging'],
  ['search-api', 'catalog'],
  ['inventory-sync', 'catalog'],
]

const constraints: Constraint[] = [
  {
    id: 'psp-capabilities',
    name: 'psp-capabilities',
    cluster: 'prod-eu',
    kind: 'K8sPSPCapabilities',
    updated: '12/8/2026',
    description:
      'Containers may only add Linux capabilities from an allowed list, and must drop the rest.',
    recommendation:
      'Set securityContext.capabilities.drop to ["ALL"] on each container, then add back only the capabilities it needs, such as NET_BIND_SERVICE.',
    violations: pspApps.flatMap(([name, namespace]) =>
      ['app', 'log-shipper'].map((container) => ({
        name,
        namespace,
        kind: 'Deployment',
        message: `container <${container}> has a disallowed capability. Allowed capabilities are ["NET_BIND_SERVICE"]`,
      }))
    ),
  },
  {
    id: 'require-resource-limits',
    name: 'require-resource-limits',
    cluster: 'staging-us',
    kind: 'K8sContainerLimits',
    updated: '12/6/2026',
    description: 'Every container sets CPU and memory limits.',
    recommendation:
      'Add resources.limits for cpu and memory to each container, sized from its recent usage.',
    violations: [
      ['fraud-scorer', 'risk'],
      ['search-api', 'catalog'],
      ['notifications', 'messaging'],
    ].map(([name, namespace]) => ({
      name,
      namespace,
      kind: 'Deployment',
      message: 'container <app> has no resource limits',
    })),
  },
  {
    id: 'block-privileged-containers',
    name: 'block-privileged-containers',
    cluster: 'prod-eu',
    kind: 'K8sPSPPrivilegedContainer',
    updated: '12/2/2026',
    description: 'Containers may not run in privileged mode.',
    recommendation:
      'Remove securityContext.privileged, and grant the specific capability the container needs instead.',
    violations: [
      ['node-agent', 'monitoring'],
      ['log-collector', 'logging'],
    ].map(([name, namespace]) => ({
      name,
      namespace,
      kind: 'DaemonSet',
      message: `Privileged container is not allowed: ${name}, securityContext: {"privileged": true}`,
    })),
  },
  {
    id: 'prohibit-role-wildcard-access',
    name: 'prohibit-role-wildcard-access',
    cluster: 'prod-us-east',
    kind: 'K8sProhibitRoleWildcardAccess',
    updated: '11/28/2026',
    description: 'Roles and ClusterRoles may not grant wildcard access.',
    recommendation:
      'List the resources and verbs the role needs instead of using "*".',
    violations: [],
  },
  {
    id: 'block-latest-image-tag',
    name: 'block-latest-image-tag',
    cluster: 'prod-eu',
    kind: 'K8sDisallowedTags',
    updated: '11/20/2026',
    description: 'Images must be pinned to a version, not the latest tag.',
    recommendation: 'Pin every image to a version tag or digest.',
    violations: [],
  },
  {
    id: 'required-owner-label',
    name: 'required-owner-label',
    cluster: 'prod-us-east',
    kind: 'K8sRequiredLabels',
    updated: '11/14/2026',
    description: 'Every namespace carries an owner label.',
    recommendation: 'Add an owner label naming the team that runs it.',
    violations: [],
  },
]

/* ── Policies and compliance data ────────────────────────────────────── */

const policies = [
  {
    name: 'prod-stack-writes',
    description: 'Only platform-team can apply runs on prod stacks',
    project: 'acme-prod',
    type: 'Stack',
    updated: '2 days ago',
  },
  {
    name: 'sso-group-bindings',
    description: 'Map identity provider groups to read and write bindings',
    project: 'default',
    type: 'Binding',
    updated: '5 days ago',
  },
  {
    name: 'workbench-prod-access',
    description: 'Agents read prod and change it only through PRs',
    project: 'acme-prod',
    type: 'Workbench',
    updated: '1 week ago',
  },
]

const generators = ['soc2-quarterly', 'pci-dss-cardholder', 'iso-27001-annual']

/* ── State and script ────────────────────────────────────────────────── */

type Page =
  | 'overview'
  | 'policies'
  | 'gatekeeper'
  | 'constraint'
  | 'vulns'
  | 'report'
  | 'compliance'

type NavId = 'overview' | 'policies' | 'gatekeeper' | 'vulns' | 'compliance'

type StatusFilter = 'all' | 'passing' | 'violations'

type DemoState = {
  page: Page
  navOpen: boolean
  constraint: string
  constraintTab: 'details' | 'resources'
  policyQuery: string
  status: StatusFilter
  displayOpen: boolean
  policiesTab: 'policies' | 'rules'
  grade: Grade | 'All'
  reportQuery: string
  report: string
  expanded: string | null
  bulk: boolean
  selected: string[]
  modal: boolean
  /** Keys from fixKey. */
  fixed: string[]
  /** The fix in flight, or just finished, and the report it's for. */
  banner: null | { report: string; ids: string[]; done: boolean }
  created: string[]
}

const initial: DemoState = {
  page: 'overview',
  navOpen: false,
  constraint: 'psp-capabilities',
  constraintTab: 'details',
  policyQuery: '',
  status: 'all',
  displayOpen: false,
  policiesTab: 'policies',
  grade: 'All',
  reportQuery: '',
  report: 'payments',
  expanded: null,
  bulk: false,
  selected: [],
  modal: false,
  fixed: [],
  banner: null,
  created: [],
}

const script: DemoStep<DemoState>[] = [
  { ms: 2800, target: 'nav-vulns' },
  {
    ms: 1500,
    target: 'nav-vulns',
    press: true,
    apply: (s) => ({ ...s, page: 'vulns', navOpen: false }),
  },
  { ms: 900, target: 'report-payments' },
  {
    ms: 1500,
    target: 'report-payments',
    press: true,
    apply: (s) => ({ ...s, page: 'report', report: 'payments' }),
  },
  {
    ms: 1700,
    target: 'cve-critical',
    press: true,
    apply: (s) => ({ ...s, expanded: CRITICAL_ID }),
  },
  {
    ms: 1000,
    target: 'bulk',
    press: true,
    apply: (s) => ({ ...s, bulk: true }),
  },
  {
    ms: 1100,
    target: 'select-critical',
    press: true,
    apply: (s) => ({ ...s, selected: [CRITICAL_ID] }),
  },
  {
    ms: 1300,
    target: 'fix-selected',
    press: true,
    apply: (s) => ({ ...s, modal: true }),
  },
  { ms: 1300, target: 'approve' },
  {
    ms: 2200,
    target: 'approve',
    press: true,
    apply: (s) => ({
      ...s,
      modal: false,
      bulk: false,
      selected: [],
      expanded: null,
      banner: { report: 'payments', ids: [CRITICAL_ID], done: false },
    }),
  },
  // The fix lands on its own (see the effect in SecurityDesktop).
  { ms: 2600 },
  {
    ms: 3800,
    target: 'back',
    press: true,
    apply: (s) => ({ ...s, page: 'vulns' }),
  },
]

const navItems: { id: NavId; label: string; short: string }[] = [
  { id: 'overview', label: 'Security overview', short: 'Overview' },
  { id: 'policies', label: 'Policies', short: 'Policies' },
  { id: 'gatekeeper', label: 'Gatekeeper', short: 'Gatekeeper' },
  { id: 'vulns', label: 'Vulnerability reports', short: 'Vulnerabilities' },
  { id: 'compliance', label: 'Compliance reports', short: 'Compliance' },
]

const navOf: Record<Page, NavId> = {
  overview: 'overview',
  policies: 'policies',
  gatekeeper: 'gatekeeper',
  constraint: 'gatekeeper',
  vulns: 'vulns',
  report: 'vulns',
  compliance: 'compliance',
}

function crumbsFor(s: DemoState) {
  switch (s.page) {
    case 'overview':
      return ['security', 'overview']
    case 'policies':
      return ['security', 'policies']
    case 'gatekeeper':
      return ['security', 'gatekeeper']
    case 'constraint':
      return [
        'security',
        'gatekeeper',
        s.constraint,
        s.constraintTab === 'details' ? 'details' : 'affectedResources',
      ]
    case 'compliance':
      return ['security', 'compliance reports']
    default:
      return ['security', 'vulnerability reports']
  }
}

type Layout = 'full' | 'mid' | 'small'

/* ── The window ──────────────────────────────────────────────────────── */

export function SecurityDesktop({
  theme = 'dark',
  className,
}: {
  theme?: ShotTheme
  className?: string
}) {
  const demo = useConsoleDemo(initial, script)
  const { s, act, setS, width } = demo
  const layout: Layout = width >= 960 ? 'full' : width >= 640 ? 'mid' : 'small'

  const go = (page: NavId) =>
    act((p) => ({ ...p, page, navOpen: false, displayOpen: false }))

  const approve = () => {
    const ids = s.selected
    act((p) => {
      // A fix still in flight lands now, so a second approval can't drop it.
      const pending = p.banner && !p.banner.done ? p.banner : null
      return {
        ...p,
        modal: false,
        bulk: false,
        selected: [],
        expanded: null,
        fixed: pending
          ? [...p.fixed, ...pending.ids.map((id) => fixKey(pending.report, id))]
          : p.fixed,
        banner: { report: p.report, ids, done: false },
      }
    })
  }

  // A fix in flight lands a moment later, whether autoplay or a visitor
  // started it, so taking over mid-fix never leaves it spinning.
  useEffect(() => {
    const fix = s.banner
    if (!fix || fix.done) return
    const timer = setTimeout(
      () =>
        setS((p) => ({
          ...p,
          fixed: [...p.fixed, ...fix.ids.map((id) => fixKey(fix.report, id))],
          banner: { ...fix, done: true },
        })),
      2200
    )
    return () => clearTimeout(timer)
  }, [s.banner, setS])

  const report = reports.find((r) => r.id === s.report) ?? reports[0]

  return (
    <ConsoleWindow
      demo={demo}
      theme={theme}
      label="Interactive Security demo"
      section="security"
      crumbs={crumbsFor(s)}
      height={600}
      className={className}
    >
      {layout === 'full' && (
        <SideNav
          active={navOf[s.page]}
          onGo={go}
        />
      )}
      <div className="relative flex min-w-0 flex-1 flex-col">
        {layout === 'mid' && (
          <NavStrip
            active={navOf[s.page]}
            onGo={go}
          />
        )}
        {layout === 'small' && (
          <NavSelect
            active={navOf[s.page]}
            open={s.navOpen}
            onToggle={() => act((p) => ({ ...p, navOpen: !p.navOpen }))}
            onGo={go}
          />
        )}
        {s.page === 'overview' && (
          <Overview
            s={s}
            theme={theme}
            layout={layout}
          />
        )}
        {s.page === 'policies' && (
          <Policies
            s={s}
            layout={layout}
            onTab={(policiesTab) => act((p) => ({ ...p, policiesTab }))}
          />
        )}
        {s.page === 'gatekeeper' && (
          <Gatekeeper
            s={s}
            layout={layout}
            onQuery={(policyQuery) => act((p) => ({ ...p, policyQuery }))}
            onDisplay={() =>
              act((p) => ({ ...p, displayOpen: !p.displayOpen }))
            }
            onStatus={(status) => act((p) => ({ ...p, status }))}
            onReset={() =>
              act((p) => ({ ...p, policyQuery: '', status: 'all' }))
            }
            onOpen={(constraint) =>
              act((p) => ({
                ...p,
                page: 'constraint',
                constraint,
                constraintTab: 'details',
              }))
            }
          />
        )}
        {s.page === 'constraint' && (
          <ConstraintPage
            s={s}
            layout={layout}
            onBack={() => act((p) => ({ ...p, page: 'gatekeeper' }))}
            onTab={(constraintTab) => act((p) => ({ ...p, constraintTab }))}
          />
        )}
        {s.page === 'vulns' && (
          <VulnReports
            s={s}
            layout={layout}
            onGrade={(grade) => act((p) => ({ ...p, grade }))}
            onQuery={(reportQuery) => act((p) => ({ ...p, reportQuery }))}
            onOpen={(id) =>
              act((p) => ({
                ...p,
                page: 'report',
                report: id,
                expanded: null,
                bulk: false,
                selected: [],
              }))
            }
          />
        )}
        {s.page === 'report' && (
          <ReportDetails
            s={s}
            report={report}
            layout={layout}
            onBack={() =>
              act((p) => ({ ...p, page: 'vulns', bulk: false, selected: [] }))
            }
            onBulk={() => act((p) => ({ ...p, bulk: !p.bulk, selected: [] }))}
            onExpand={(id) =>
              act((p) => ({ ...p, expanded: p.expanded === id ? null : id }))
            }
            onSelect={(id) =>
              act((p) => ({
                ...p,
                selected: p.selected.includes(id)
                  ? p.selected.filter((x) => x !== id)
                  : [...p.selected, id],
              }))
            }
            onFix={() => act((p) => ({ ...p, modal: true }))}
          />
        )}
        {s.page === 'compliance' && (
          <Compliance
            s={s}
            layout={layout}
            onCreate={(name) =>
              act((p) => ({ ...p, created: [...p.created, name] }))
            }
          />
        )}
      </div>
      <AnimatePresence>
        {s.modal && (
          <FixModal
            report={report}
            ids={s.selected}
            onClose={() => act((p) => ({ ...p, modal: false }))}
            onApprove={approve}
          />
        )}
      </AnimatePresence>
    </ConsoleWindow>
  )
}

/* ── Navigation ──────────────────────────────────────────────────────── */

function SideNav({
  active,
  onGo,
}: {
  active: NavId
  onGo: (id: NavId) => void
}) {
  return (
    <nav
      aria-label="Security"
      className={cn(
        'flex w-[196px] shrink-0 flex-col gap-0.5 border-r p-3',
        ui.line
      )}
    >
      <span className="mb-2 px-2 pt-1 text-[13px] font-semibold">Security</span>
      {navItems.map((item) => (
        <button
          key={item.id}
          type="button"
          data-demo={`nav-${item.id}`}
          aria-current={active === item.id ? 'page' : undefined}
          onClick={() => onGo(item.id)}
          className={cn(
            'px-2.5 py-1.5 text-left text-[12.5px] transition-colors',
            radius.inner,
            active === item.id
              ? cn(ui.fillTwo, 'text-(--s-text)')
              : cn(ui.light, 'hover:bg-(--s-fill)')
          )}
        >
          {item.label}
        </button>
      ))}
    </nav>
  )
}

function NavStrip({
  active,
  onGo,
}: {
  active: NavId
  onGo: (id: NavId) => void
}) {
  return (
    <nav
      aria-label="Security"
      className={cn(
        'flex h-10 shrink-0 items-center gap-1 border-b px-3',
        ui.line
      )}
    >
      {navItems.map((item) => (
        <button
          key={item.id}
          type="button"
          data-demo={`nav-${item.id}`}
          aria-current={active === item.id ? 'page' : undefined}
          onClick={() => onGo(item.id)}
          className={cn(
            'shrink-0 px-2.5 py-1 text-[12px] whitespace-nowrap transition-colors',
            radius.inner,
            active === item.id
              ? cn(ui.fillTwo, 'text-(--s-text)')
              : cn(ui.xlight, 'hover:text-(--s-text)')
          )}
        >
          {item.short}
        </button>
      ))}
    </nav>
  )
}

function NavSelect({
  active,
  open,
  onToggle,
  onGo,
}: {
  active: NavId
  open: boolean
  onToggle: () => void
  onGo: (id: NavId) => void
}) {
  const current = navItems.find((n) => n.id === active) ?? navItems[0]
  return (
    <div className={cn('relative shrink-0 border-b px-3 py-2', ui.line)}>
      <button
        type="button"
        data-demo="nav-vulns"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={onToggle}
        className={cn(
          'flex h-8 w-full items-center gap-2 border px-2.5 text-[12.5px]',
          radius.inner,
          ui.line,
          ui.fill
        )}
      >
        <span className={ui.xlight}>Security</span>
        <span className="min-w-0 flex-1 truncate text-left">
          {current.label}
        </span>
        <DropdownArrowIcon
          size={11}
          className={ui.xlight}
        />
      </button>
      {open && (
        <div
          role="menu"
          className={cn(
            'absolute inset-x-3 top-[calc(100%-4px)] z-10 flex flex-col border p-1 shadow-(--s-glow)',
            radius.inner,
            ui.card
          )}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              onClick={() => onGo(item.id)}
              className={cn(
                'px-2.5 py-1.5 text-left text-[12.5px]',
                radius.inner,
                item.id === active ? ui.fillTwo : 'hover:bg-(--s-fill)'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ── Shared pieces ───────────────────────────────────────────────────── */

function Toolbar({ children }: React.PropsWithChildren) {
  return (
    <div
      className={cn(
        'flex h-12 shrink-0 items-center gap-2 border-b px-4',
        ui.line
      )}
    >
      {children}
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
      strokeWidth="1.4"
      aria-hidden="true"
      className="shrink-0"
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

function SearchInput({
  placeholder,
  value,
  onChange,
}: {
  placeholder: string
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label
      className={cn(
        'flex h-8 max-w-[300px] min-w-0 flex-1 items-center gap-2 border px-2.5 focus-within:border-(--s-action-line)',
        radius.inner,
        ui.line,
        ui.fill,
        ui.xlight
      )}
    >
      <SearchIcon />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[12.5px] text-(--s-text) outline-none placeholder:text-(--s-faint)"
      />
    </label>
  )
}

function SelectBox({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex h-8 shrink-0 items-center gap-2 border px-2.5 text-[12.5px] whitespace-nowrap',
        radius.inner,
        ui.line,
        ui.fill
      )}
    >
      {children}
      <DropdownArrowIcon
        size={10}
        className={ui.xlight}
      />
    </span>
  )
}

function ErrorIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      className={cn('size-3 shrink-0', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
      />
      <path
        d="M8 4.75v4M8 10.75v.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function Caret({ open }: { open?: boolean }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={cn(
        'shrink-0 transition-transform',
        ui.xlight,
        open && 'rotate-90'
      )}
    >
      <path d="m6 3.5 4.5 4.5L6 12.5" />
    </svg>
  )
}

/** Gatekeeper ColViolations: danger with an icon, success at zero. */
function ViolationsChip({ count }: { count: number }) {
  return (
    <Chip
      tone={count ? 'danger' : 'success'}
      className="w-[52px] justify-center tabular-nums"
    >
      {count > 0 && <ErrorIcon />}
      {count}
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
        'sticky top-0 z-[1] grid h-9 shrink-0 items-center gap-3 border-b px-4 text-[12px] font-semibold whitespace-nowrap [&>span]:truncate',
        ui.line,
        ui.fill,
        ui.xlight
      )}
    >
      {children}
    </div>
  )
}

const rowClass = cn(
  'grid w-full items-center gap-3 border-b px-4 py-2.5 text-left text-[12.5px] transition-colors hover:bg-(--s-fill)',
  ui.line
)

function Stacked({
  first,
  second,
  mono,
}: {
  first: React.ReactNode
  second?: React.ReactNode
  mono?: boolean
}) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span
        className={cn(
          'truncate',
          mono && 'font-console-mono text-[11.5px] font-semibold'
        )}
      >
        {first}
      </span>
      {second && (
        <span className={cn('truncate text-[11.5px]', ui.xlight)}>
          {second}
        </span>
      )}
    </span>
  )
}

/* ── Security overview ───────────────────────────────────────────────── */

// Chart colors the console defines (CHART_COLOR_MAP for the security charts
// in dark mode, HOME_CHARTS_COLORS for stronger fills on light stages).
const chartColors = {
  dark: {
    green: '#6AF1C2',
    blue: '#C2E9FF',
    yellow: '#FFF59E',
    red: '#F599A8',
    redDark: '#E95374',
  },
  light: {
    green: '#17E8A0',
    blue: '#4DBEFF',
    yellow: '#FFD346',
    red: '#F599A8',
    redDark: '#E95374',
  },
}

// TreeMap blueScheme in the console.
const blueScheme = [
  '#d6f0ff',
  '#c2e9ff',
  '#ade1ff',
  '#99daff',
  '#66c7ff',
  '#4dbeff',
  '#33b4ff',
  '#0aa5ff',
]

type Datum = { label: string; value: number; color: string }

function Overview({
  s,
  theme,
  layout,
}: {
  s: DemoState
  theme: ShotTheme
  layout: Layout
}) {
  const c = chartColors[theme]
  const usEastGrade = gradeOf(reports.flatMap((r) => liveCves(r, s.fixed)))
  // The other 30 clusters, plus prod-us-east's own grade.
  const gradeCounts: Record<Grade, number> = { A: 14, B: 8, C: 5, D: 3, F: 0 }
  gradeCounts[usEastGrade] += 1
  const violated = new Set(
    constraints.filter((x) => x.violations.length).map((x) => x.cluster)
  ).size

  const charts: { title: string; data: Datum[]; center: [string, string] }[] = [
    {
      title: 'cluster violations',
      data: [
        { label: 'Without violations', value: 31 - violated, color: c.green },
        { label: 'With violations', value: violated, color: c.red },
      ],
      center: [`${Math.round(((31 - violated) / 31) * 100)}%`, 'Compliance'],
    },
    {
      title: 'constraints by enforcement',
      data: [
        { label: 'Dryrun', value: 12, color: c.green },
        { label: 'Warn', value: 9, color: c.yellow },
        { label: 'Deny', value: 27, color: c.red },
      ],
      center: ['48', 'Constraints'],
    },
    {
      title: 'cluster security grades',
      data: [
        { label: 'A', value: gradeCounts.A, color: c.green },
        { label: 'B', value: gradeCounts.B, color: c.blue },
        { label: 'C', value: gradeCounts.C, color: c.yellow },
        { label: 'D', value: gradeCounts.D, color: c.red },
        { label: 'F', value: gradeCounts.F, color: c.redDark },
      ],
      center: [`${Math.round((gradeCounts.A / 31) * 100)}%`, 'Compliance'],
    },
  ]

  const usEastCount = reports.reduce(
    (sum, r) => sum + liveCves(r, s.fixed).length,
    0
  )
  const projects: { name: string; clusters: [string, number][] }[] = [
    {
      name: 'acme-prod',
      clusters: [
        ['prod-us-east', usEastCount],
        ['prod-eu', 24],
        ['prod-ap', 11],
      ],
    },
    {
      name: 'acme-staging',
      clusters: [
        ['staging-us', 15],
        ['staging-eu', 8],
      ],
    },
    { name: 'sandbox', clusters: [['dev-sandbox', 6]] },
  ]

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <div
        className={cn(
          'grid gap-3',
          layout === 'small' ? 'grid-cols-1' : 'grid-cols-3'
        )}
      >
        {charts.map((chart) => (
          <ChartCard
            key={chart.title}
            title={chart.title}
            data={chart.data}
            center={chart.center}
            layout={layout}
          />
        ))}
      </div>
      <section
        className={cn('flex shrink-0 flex-col border', radius.card, ui.line)}
      >
        <header
          className={cn(
            'flex items-center gap-2 border-b px-3.5 py-2.5 text-[12.5px] font-semibold',
            ui.line,
            ui.fill
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            clusters by vulnerability count
          </span>
          {layout !== 'small' && (
            <span className={cn('font-normal', ui.xlight)}>
              minimum severity:
            </span>
          )}
          <Chip tone="success">A</Chip>
        </header>
        <div
          className={cn(
            'flex gap-1.5 p-3',
            layout === 'small' ? 'h-[150px]' : 'h-[176px]'
          )}
        >
          {projects.map((project) => {
            const total = project.clusters.reduce((sum, [, n]) => sum + n, 0)
            return (
              <div
                key={project.name}
                style={{ flexGrow: total }}
                className="flex min-w-0 basis-0 flex-col gap-1"
              >
                <span className={cn('truncate text-[11px]', ui.xlight)}>
                  {project.name}
                </span>
                <div className="flex min-h-0 flex-1 flex-col gap-1">
                  {project.clusters.map(([name, n]) => (
                    <div
                      key={name}
                      style={{
                        flexGrow: n,
                        backgroundColor:
                          blueScheme[Math.min(7, Math.floor(n / 4))],
                        transition: 'flex-grow 0.7s ease',
                      }}
                      className={cn(
                        'flex min-h-0 basis-0 flex-col justify-center overflow-hidden px-2 text-[11px] leading-tight text-[#0E1015]',
                        radius.chip
                      )}
                    >
                      <span className="truncate font-semibold">{name}</span>
                      <span className="truncate tabular-nums">{n}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ChartCard({
  title,
  data,
  center,
  layout,
}: {
  title: string
  data: Datum[]
  center: [string, string]
  layout: Layout
}) {
  const row = layout === 'small'
  return (
    <section
      className={cn('flex min-w-0 flex-col border', radius.card, ui.line)}
    >
      <header
        className={cn(
          'flex items-center gap-2 border-b px-3.5 py-2.5 text-[12.5px] font-semibold',
          ui.line,
          ui.fill
        )}
      >
        <span className="min-w-0 flex-1 truncate">{title}</span>
        <InfoIcon
          size={12}
          className={ui.xlight}
        />
      </header>
      <div
        className={cn(
          'flex items-center gap-4 p-3.5',
          row ? 'flex-row' : 'flex-col'
        )}
      >
        <RadialChart
          data={data}
          center={center}
          size={row ? 84 : layout === 'mid' ? 104 : 124}
        />
        <ul
          className={cn(
            'm-0 flex list-none flex-col gap-1 p-0 text-[11.5px]',
            row ? 'min-w-0 flex-1' : 'w-full'
          )}
        >
          {data.map((d) => (
            <li
              key={d.label}
              className="flex items-center gap-2"
            >
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
                {d.label}
              </span>
              <span className="tabular-nums">{d.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** The console's RadialBar: one ring, segments with a small gap. */
function RadialChart({
  data,
  center,
  size,
}: {
  data: Datum[]
  center: [string, string]
  size: number
}) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1
  const r = 43
  const shares = data.map((d) => (d.value / total) * 100)
  const starts = shares.map((_, i) =>
    shares.slice(0, i).reduce((sum, v) => sum + v, 0)
  )
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        aria-hidden="true"
        className="-rotate-90"
      >
        {data.map((d, i) => {
          const len = Math.max(0, shares[i] - 1.5)
          const offset = -starts[i]
          return (
            <circle
              key={d.label}
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke={d.color}
              strokeWidth="12"
              pathLength={100}
              style={{
                strokeDasharray: `${len} ${100 - len}`,
                strokeDashoffset: offset,
                transition:
                  'stroke-dasharray 0.7s ease, stroke-dashoffset 0.7s ease',
              }}
            />
          )
        })}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={cn(
            'font-console-mono leading-none',
            size < 100 ? 'text-[15px]' : 'text-[19px]'
          )}
        >
          {center[0]}
        </span>
        <span
          className={cn(
            'mt-1',
            size < 100 ? 'text-[9px]' : 'text-[10px]',
            ui.light
          )}
        >
          {center[1]}
        </span>
      </span>
    </div>
  )
}

/* ── Policies ────────────────────────────────────────────────────────── */

function Tabs<T extends string>({
  tabs,
  active,
  onTab,
}: {
  tabs: { id: T; label: string }[]
  active: T
  onTab: (id: T) => void
}) {
  return (
    <div
      role="tablist"
      className="flex min-w-0 items-center gap-1"
    >
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onTab(t.id)}
          className={cn(
            'h-8 shrink-0 px-2.5 text-[12.5px] whitespace-nowrap transition-colors',
            radius.inner,
            active === t.id
              ? cn(ui.fillTwo, 'text-(--s-text)')
              : cn(ui.xlight, 'hover:text-(--s-text)')
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

function Policies({
  s,
  layout,
  onTab,
}: {
  s: DemoState
  layout: Layout
  onTab: (tab: 'policies' | 'rules') => void
}) {
  const cols =
    layout === 'full'
      ? 'minmax(0,1fr) 120px 88px 88px 14px'
      : layout === 'mid'
        ? 'minmax(0,1fr) 88px 88px 14px'
        : 'minmax(0,1fr) auto'
  return (
    <>
      <Toolbar>
        <Tabs
          tabs={[
            { id: 'policies', label: 'Policies' },
            { id: 'rules', label: 'Attachment rules' },
          ]}
          active={s.policiesTab}
          onTab={onTab}
        />
      </Toolbar>
      {s.policiesTab === 'rules' ? (
        <EmptyState message="No attachment rules found." />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <HeaderRow cols={cols}>
            <span>Policies</span>
            {layout === 'full' && <span>Project</span>}
            <span>Type</span>
            {layout !== 'small' && <span>Updated</span>}
          </HeaderRow>
          {policies.map((p) => (
            <div
              key={p.name}
              style={{ gridTemplateColumns: cols }}
              className={rowClass}
            >
              <Stacked
                first={p.name}
                second={p.description}
              />
              {layout === 'full' && (
                <span className={cn('truncate text-[12px]', ui.xlight)}>
                  {p.project}
                </span>
              )}
              <span>
                <Chip>{p.type}</Chip>
              </span>
              {layout !== 'small' && (
                <span className={cn('text-[12px]', ui.xlight)}>
                  {p.updated}
                </span>
              )}
              {layout !== 'small' && <Caret />}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function EmptyState({
  message,
  children,
}: React.PropsWithChildren<{ message: string }>) {
  return (
    <div
      className={cn(
        'flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-[13px]',
        ui.light
      )}
    >
      {message}
      {children}
    </div>
  )
}

/* ── Gatekeeper ──────────────────────────────────────────────────────── */

function Gatekeeper({
  s,
  layout,
  onQuery,
  onDisplay,
  onStatus,
  onReset,
  onOpen,
}: {
  s: DemoState
  layout: Layout
  onQuery: (q: string) => void
  onDisplay: () => void
  onStatus: (f: StatusFilter) => void
  onReset: () => void
  onOpen: (id: string) => void
}) {
  const q = s.policyQuery.trim().toLowerCase()
  const rows = constraints.filter(
    (x) =>
      (!q || x.name.includes(q) || x.cluster.includes(q)) &&
      (s.status === 'all' ||
        (s.status === 'violations') === x.violations.length > 0)
  )
  const cols =
    layout === 'full'
      ? 'minmax(0,1.3fr) minmax(0,0.7fr) 64px minmax(0,1.5fr) 14px'
      : layout === 'mid'
        ? 'minmax(0,1.4fr) minmax(0,0.8fr) 64px 14px'
        : 'minmax(0,1fr) 64px'
  return (
    <>
      <Toolbar>
        <SearchInput
          placeholder="Search policies"
          value={s.policyQuery}
          onChange={onQuery}
        />
        <button
          type="button"
          aria-expanded={s.displayOpen}
          onClick={onDisplay}
          className={cn(
            'relative flex h-8 shrink-0 items-center gap-1.5 border px-2.5 text-[12.5px]',
            radius.inner,
            ui.line,
            s.displayOpen ? ui.fillTwo : ui.fill
          )}
        >
          Display
          {s.status !== 'all' && (
            <span className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-(--s-info-line)" />
          )}
        </button>
      </Toolbar>
      {s.displayOpen && (
        <div
          className={cn(
            'flex shrink-0 items-center gap-3 border-b px-4 py-2 text-[12px]',
            ui.line,
            ui.fill
          )}
        >
          <span className={ui.xlight}>Status</span>
          <Tabs
            tabs={[
              { id: 'all', label: 'All' },
              { id: 'passing', label: 'Passing' },
              { id: 'violations', label: 'Violations' },
            ]}
            active={s.status}
            onTab={onStatus}
          />
        </div>
      )}
      {rows.length === 0 ? (
        <EmptyState message="No policies found.">
          <button
            type="button"
            onClick={onReset}
            className={cn(
              'h-8 px-3 text-[12.5px] font-semibold',
              radius.inner,
              actionButton
            )}
          >
            Reset filters
          </button>
        </EmptyState>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <HeaderRow cols={cols}>
            <span>Policy</span>
            {layout !== 'small' && <span>Cluster</span>}
            <span className="text-center">Violations</span>
            {layout === 'full' && <span>Description</span>}
          </HeaderRow>
          {rows.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => onOpen(x.id)}
              aria-label={`View ${x.name} details`}
              style={{ gridTemplateColumns: cols }}
              className={rowClass}
            >
              <Stacked
                first={x.name}
                second={layout === 'small' ? x.cluster : undefined}
              />
              {layout !== 'small' && (
                <span className={cn('truncate', ui.light)}>{x.cluster}</span>
              )}
              <span className="flex justify-center">
                <ViolationsChip count={x.violations.length} />
              </span>
              {layout === 'full' && (
                <span className={cn('truncate text-[12px]', ui.xlight)}>
                  {x.description}
                </span>
              )}
              {layout !== 'small' && <Caret />}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function ConstraintPage({
  s,
  layout,
  onBack,
  onTab,
}: {
  s: DemoState
  layout: Layout
  onBack: () => void
  onTab: (tab: 'details' | 'resources') => void
}) {
  const x = constraints.find((c) => c.id === s.constraint) ?? constraints[0]
  const cols =
    layout === 'full'
      ? 'minmax(0,0.9fr) minmax(0,0.7fr) 96px minmax(0,2fr)'
      : layout === 'mid'
        ? 'minmax(0,1fr) minmax(0,0.8fr) minmax(0,1.6fr)'
        : 'minmax(0,1fr)'
  const side: [string, React.ReactNode][] = [
    ['Policy name', x.name],
    ['Last Updated', x.updated],
    ['Violations', <ViolationsChip count={x.violations.length} />],
    ['Kind', x.kind],
    ['Cluster name', <span className="text-(--s-info)">{x.cluster}</span>],
  ]
  return (
    <>
      <Toolbar>
        <BackButton
          label="Back to Gatekeeper"
          onClick={onBack}
        />
        <Tabs
          tabs={[
            { id: 'details', label: 'Details' },
            {
              id: 'resources',
              label: layout === 'small' ? 'Resources' : 'Affected resources',
            },
          ]}
          active={s.constraintTab}
          onTab={onTab}
        />
      </Toolbar>
      {s.constraintTab === 'details' ? (
        <div
          className={cn(
            'flex min-h-0 flex-1 gap-6 overflow-y-auto p-5',
            layout === 'small' && 'flex-col gap-4 p-4'
          )}
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h3 className="m-0 text-[15px] font-semibold">Description</h3>
            <p className={cn('m-0 mb-3 leading-[1.6]', ui.light)}>
              {x.description}
            </p>
            <h3 className="m-0 text-[15px] font-semibold">
              Recommended action
            </h3>
            <p className={cn('m-0 leading-[1.6]', ui.light)}>
              {x.recommendation}
            </p>
          </div>
          <dl
            className={cn(
              'm-0 grid shrink-0 content-start gap-3 self-start border p-3.5',
              radius.card,
              ui.line,
              layout === 'small' ? 'grid-cols-2' : 'w-[200px]'
            )}
          >
            {side.map(([label, value]) => (
              <div
                key={label}
                className="flex min-w-0 flex-col gap-1"
              >
                <dt
                  className={cn(
                    'text-[11px] font-semibold tracking-wide uppercase',
                    ui.xlight
                  )}
                >
                  {label}
                </dt>
                <dd className="m-0 truncate text-[12.5px]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : x.violations.length === 0 ? (
        <EmptyState message="No affected resources." />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          {layout !== 'small' && (
            <HeaderRow cols={cols}>
              <span>Resource Name</span>
              <span>Namespace</span>
              {layout === 'full' && <span>Kind</span>}
              <span>Error Message</span>
            </HeaderRow>
          )}
          {x.violations.map((v, i) => (
            <div
              key={i}
              style={{ gridTemplateColumns: cols }}
              className={rowClass}
            >
              {layout === 'small' ? (
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="truncate">
                    {v.name} <span className={ui.xlight}>in {v.namespace}</span>
                  </span>
                  <span
                    className={cn(
                      'font-console-mono truncate text-[11px]',
                      ui.xlight
                    )}
                  >
                    {v.message}
                  </span>
                </span>
              ) : (
                <>
                  <span className="truncate">{v.name}</span>
                  <span className={cn('truncate', ui.light)}>
                    {v.namespace}
                  </span>
                  {layout === 'full' && (
                    <span className={cn('truncate', ui.light)}>{v.kind}</span>
                  )}
                  <span
                    title={v.message}
                    className={cn(
                      'font-console-mono truncate text-[11px]',
                      ui.xlight
                    )}
                  >
                    {v.message}
                  </span>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}

function BackButton({
  label,
  onClick,
  demo,
}: {
  label: string
  onClick: () => void
  demo?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      data-demo={demo}
      onClick={onClick}
      className={cn(
        'flex size-8 shrink-0 items-center justify-center border transition-colors hover:bg-(--s-fill2)',
        radius.inner,
        ui.line,
        ui.fill
      )}
    >
      <ArrowLeftIcon size={13} />
    </button>
  )
}

/* ── Vulnerability reports ───────────────────────────────────────────── */

function SummaryChips({ counts }: { counts: number[] }) {
  const tones = ['danger', 'danger', 'warning', 'neutral'] as const
  return (
    <span className="flex gap-1">
      {counts.map((n, i) => (
        <Chip
          key={severityOrder[i]}
          tone={n ? tones[i] : 'neutral'}
          className={cn(
            'w-[26px] justify-center px-0 tabular-nums',
            !n && 'bg-transparent font-normal text-(--s-faint)'
          )}
        >
          {n}
        </Chip>
      ))}
    </span>
  )
}

function VulnReports({
  s,
  layout,
  onGrade,
  onQuery,
  onOpen,
}: {
  s: DemoState
  layout: Layout
  onGrade: (g: Grade | 'All') => void
  onQuery: (q: string) => void
  onOpen: (id: string) => void
}) {
  const withGrades = reports.map((r) => {
    const cves = liveCves(r, s.fixed)
    return { r, grade: gradeOf(cves), summary: summaryOf(cves) }
  })
  const q = s.reportQuery.trim().toLowerCase()
  const searched = withGrades.filter(
    ({ r }) => !q || r.image.includes(q) || r.service.includes(q)
  )
  const counts = Object.fromEntries(
    grades.map((g) => [g, searched.filter((x) => x.grade === g).length])
  ) as Record<Grade, number>
  const rows = searched.filter((x) => s.grade === 'All' || x.grade === s.grade)
  const cols =
    layout === 'full'
      ? 'minmax(0,1.7fr) minmax(0,0.7fr) minmax(0,0.8fr) 44px 116px 14px'
      : layout === 'mid'
        ? 'minmax(0,1.5fr) minmax(0,0.7fr) 44px 116px 14px'
        : 'minmax(0,1fr) 36px'

  return (
    <>
      <Toolbar>
        <SearchInput
          placeholder="Search vulnerability reports"
          value={s.reportQuery}
          onChange={onQuery}
        />
        {layout !== 'small' && <SelectBox>prod-us-east</SelectBox>}
        {layout === 'full' && (
          <SelectBox>
            <span className={ui.light}>All namespaces</span>
          </SelectBox>
        )}
      </Toolbar>
      <div
        role="tablist"
        aria-label="Grade"
        className={cn(
          'flex shrink-0 items-center gap-0.5 border-b px-3',
          ui.line
        )}
      >
        {(['All', ...grades] as const).map((g) => {
          const n = g === 'All' ? searched.length : counts[g]
          const active = s.grade === g
          return (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={active}
              data-demo={`grade-${g}`}
              onClick={() => onGrade(g)}
              className={cn(
                'flex h-10 shrink-0 items-center gap-1.5 border-b-2 text-[12.5px] transition-colors',
                layout === 'small' ? 'px-1.5' : 'px-2.5',
                active
                  ? 'border-(--s-action) text-(--s-text)'
                  : cn('border-transparent hover:text-(--s-text)', ui.xlight)
              )}
            >
              {g}
              <Chip
                tone={n ? gradeTone[g] : 'neutral'}
                className="px-1.5 tabular-nums"
              >
                {n}
              </Chip>
            </button>
          )
        })}
      </div>
      {rows.length === 0 ? (
        <EmptyState message="No vulnerability reports found." />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <HeaderRow cols={cols}>
            <span>Image</span>
            {layout !== 'small' && <span>Namespace(s)</span>}
            {layout === 'full' && <span>Service(s)</span>}
            <span>Grade</span>
            {layout !== 'small' && <span>Summary</span>}
          </HeaderRow>
          {rows.map(({ r, grade, summary }) => (
            <button
              key={r.id}
              type="button"
              data-demo={`report-${r.id}`}
              onClick={() => onOpen(r.id)}
              aria-label={`View ${r.image} report`}
              style={{ gridTemplateColumns: cols }}
              className={rowClass}
            >
              <Stacked
                first={r.image}
                second={layout === 'small' ? r.namespace : undefined}
              />
              {layout !== 'small' && (
                <span className={cn('truncate', ui.light)}>{r.namespace}</span>
              )}
              {layout === 'full' && (
                <span className={cn('truncate', ui.light)}>{r.service}</span>
              )}
              <span>
                <Chip
                  tone={gradeTone[grade]}
                  className="w-[26px] justify-center px-0"
                >
                  {grade}
                </Chip>
              </span>
              {layout !== 'small' && <SummaryChips counts={summary} />}
              {layout !== 'small' && <Caret />}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function Checkbox({
  checked,
  label,
  onChange,
  demo,
}: {
  checked: boolean
  label: string
  onChange: () => void
  demo?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      data-demo={demo}
      onClick={onChange}
      className={cn(
        'flex size-4 shrink-0 items-center justify-center border transition-colors',
        radius.chip,
        checked
          ? 'border-(--s-action-line) bg-(--s-action-bg) text-(--s-action)'
          : 'border-(--s-line-strong)'
      )}
    >
      {checked && <Check className="size-3 text-(--s-action)" />}
    </button>
  )
}

function ReportDetails({
  s,
  report,
  layout,
  onBack,
  onBulk,
  onExpand,
  onSelect,
  onFix,
}: {
  s: DemoState
  report: Report
  layout: Layout
  onBack: () => void
  onBulk: () => void
  onExpand: (id: string) => void
  onSelect: (id: string) => void
  onFix: () => void
}) {
  const cves = [...liveCves(report, s.fixed)].sort(
    (a, b) =>
      severityOrder.indexOf(a.severity) - severityOrder.indexOf(b.severity)
  )
  const base =
    layout === 'full'
      ? '14px minmax(0,1.3fr) minmax(0,0.8fr) 72px 96px 76px'
      : layout === 'mid'
        ? '14px minmax(0,1.3fr) minmax(0,0.8fr) 100px 76px'
        : '14px minmax(0,1fr) 70px'
  const cols = s.bulk ? `16px ${base}` : base
  const fix = s.banner?.report === report.id ? s.banner : null
  const banner = fix && (fix.done ? 'done' : 'working')
  const fixPkgs = [
    ...new Set(
      report.cves.filter((c) => fix?.ids.includes(c.id)).map((c) => c.pkg)
    ),
  ].join(', ')
  const criticalLeft = cves.some((c) => c.severity === 'Critical')

  return (
    <>
      <Toolbar>
        <BackButton
          label="Return to security"
          onClick={onBack}
          demo="back"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[12.5px] font-semibold">
            {report.image}
          </span>
          <span className={cn('truncate text-[11.5px]', ui.xlight)}>
            cluster: prod-us-east (prod-us-east)
          </span>
        </span>
        <button
          type="button"
          data-demo="bulk"
          onClick={onBulk}
          className={cn(
            'h-8 shrink-0 border px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors hover:bg-(--s-fill2)',
            radius.inner,
            ui.line,
            ui.fill
          )}
        >
          {s.bulk ? 'Exit selection' : 'Bulk select'}
        </button>
      </Toolbar>
      <AnimatePresence initial={false}>
        {banner && (
          <motion.div
            key="banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className={cn('shrink-0 overflow-hidden border-b', ui.line)}
          >
            <div
              className={cn(
                'flex items-center gap-2.5 px-4 py-2.5 text-[12.5px]',
                banner === 'done' ? 'bg-(--s-success-bg)' : ui.fill
              )}
            >
              {banner === 'working' ? <AgentAvatar size={18} /> : <Check />}
              <span className="min-w-0 flex-1 truncate">
                {banner === 'working'
                  ? `demo-workbench is fixing ${fixPkgs}`
                  : criticalLeft
                    ? `Merged and rescanned: ${fixPkgs} fixed`
                    : 'Merged and rescanned: no critical CVEs'}
              </span>
              {banner === 'working' ? (
                <Spinner />
              ) : (
                <Chip tone="success">
                  <PrOpenIcon size={10} />
                  #248
                </Chip>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        <HeaderRow cols={cols}>
          {s.bulk && <span />}
          <span />
          <span>ID</span>
          {layout !== 'small' && <span>Package</span>}
          {layout === 'full' && <span>Version</span>}
          {layout !== 'small' && <span>Fixed version(s)</span>}
          <span>Severity</span>
        </HeaderRow>
        {cves.length === 0 && (
          <EmptyState message="No vulnerabilities found." />
        )}
        <AnimatePresence initial={false}>
          {cves.map((c) => {
            const open = s.expanded === c.id
            const fixing = banner === 'working' && !!fix?.ids.includes(c.id)
            const isCritical = c.id === CRITICAL_ID
            return (
              <motion.div
                key={c.id}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.4 }}
                className={cn('overflow-hidden border-b', ui.line)}
              >
                <div
                  style={{ gridTemplateColumns: cols }}
                  className={cn(
                    'grid items-center gap-3 px-4 transition-colors',
                    fixing && 'bg-(--s-info-bg)'
                  )}
                >
                  {s.bulk && (
                    <Checkbox
                      checked={s.selected.includes(c.id)}
                      label={`Select ${c.id}`}
                      onChange={() => onSelect(c.id)}
                      demo={isCritical ? 'select-critical' : undefined}
                    />
                  )}
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-label={`${open ? 'Collapse' : 'Expand'} ${c.id}`}
                    data-demo={isCritical ? 'cve-critical' : undefined}
                    onClick={() => onExpand(c.id)}
                    style={{
                      gridColumn: s.bulk ? '2 / -1' : '1 / -1',
                      gridTemplateColumns: 'subgrid',
                    }}
                    className="grid items-center gap-3 py-2.5 text-left text-[12.5px]"
                  >
                    <Caret open={open} />
                    {layout === 'small' ? (
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="font-console-mono truncate text-[11.5px] text-(--s-info)">
                          {c.id}
                        </span>
                        <span
                          className={cn(
                            'font-console-mono truncate text-[11px]',
                            ui.xlight
                          )}
                        >
                          {c.pkg} {c.installed} → {c.fixed}
                        </span>
                      </span>
                    ) : (
                      <span className="font-console-mono truncate text-[11.5px] text-(--s-info)">
                        {c.id}
                      </span>
                    )}
                    {layout !== 'small' && (
                      <span className="truncate">{c.pkg}</span>
                    )}
                    {layout === 'full' && (
                      <span
                        className={cn(
                          'font-console-mono truncate text-[11px]',
                          ui.light
                        )}
                      >
                        {c.installed}
                      </span>
                    )}
                    {layout !== 'small' && (
                      <span
                        className={cn(
                          'font-console-mono truncate text-[11px]',
                          ui.light
                        )}
                      >
                        {c.fixed}
                      </span>
                    )}
                    <span>
                      {fixing ? (
                        <Chip
                          tone="info"
                          className="w-[68px] justify-center"
                        >
                          <Spinner />
                          Fixing
                        </Chip>
                      ) : (
                        <Chip
                          tone={severityTone[c.severity]}
                          className="w-[68px] justify-center"
                        >
                          {c.severity}
                        </Chip>
                      )}
                    </span>
                  </button>
                </div>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div
                        className={cn(
                          'flex flex-col gap-1.5 px-4 pt-1 pb-3.5 text-[12px] leading-[1.55]',
                          layout === 'small' ? 'pl-4' : 'pl-[42px]'
                        )}
                      >
                        <span className="font-semibold">{c.title}</span>
                        <span className={ui.light}>{c.description}</span>
                        <span className="mt-1 font-semibold">
                          CVSS Vector (source nvd, score: {c.score.toFixed(1)})
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {s.bulk && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            className={cn(
              'absolute bottom-4 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-3 border py-1.5 pr-1.5 pl-3 text-[12.5px] whitespace-nowrap shadow-(--s-glow)',
              radius.card,
              ui.line,
              ui.fillTwo
            )}
          >
            <span>{s.selected.length} selected</span>
            <button
              type="button"
              data-demo="fix-selected"
              disabled={s.selected.length === 0}
              onClick={onFix}
              className={cn(
                'flex h-7 items-center gap-1.5 px-2.5 text-[12px] font-semibold disabled:opacity-50',
                radius.inner,
                actionButton
              )}
            >
              <AiSparkleOutlineIcon size={12} />
              Fix{' '}
              {s.selected.length > 1
                ? `${s.selected.length} vulnerabilities`
                : 'vulnerability'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function FixModal({
  report,
  ids,
  onClose,
  onApprove,
}: {
  report: Report
  ids: string[]
  onClose: () => void
  onApprove: () => void
}) {
  const picked = report.cves.filter((c) => ids.includes(c.id))
  const title =
    picked.length > 1
      ? `Fix ${picked.length} vulnerabilities`
      : 'Fix vulnerability'
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="absolute inset-0 z-10 flex items-center justify-center bg-[rgb(10_12_16/0.5)] p-3"
    >
      <motion.div
        role="dialog"
        aria-label={title}
        initial={{ y: 8 }}
        animate={{ y: 0 }}
        className={cn(
          'flex w-full max-w-[440px] flex-col gap-4 border p-4 shadow-(--s-glow)',
          radius.card,
          ui.card
        )}
      >
        <div className="flex items-center gap-2">
          <AiSparkleOutlineIcon
            size={14}
            className={ui.light}
          />
          <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
            {title}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className={cn(
              'flex size-7 items-center justify-center hover:bg-(--s-fill2)',
              radius.inner,
              ui.light
            )}
          >
            <CloseIcon size={12} />
          </button>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-[12.5px] font-semibold">
            Select a workbench
            <InfoIcon
              size={11}
              className={ui.xlight}
            />
          </span>
          <span
            className={cn(
              'flex h-9 items-center gap-2 border px-2.5',
              radius.inner,
              ui.line,
              ui.fill
            )}
          >
            <WorkbenchIcon size={13} />
            <span className="min-w-0 flex-1 truncate">demo-workbench</span>
            <DropdownArrowIcon
              size={10}
              className={ui.xlight}
            />
          </span>
        </div>
        <div
          className={cn(
            'flex flex-col gap-2 border bg-(--s-well) p-3 text-[12.5px] leading-[1.6]',
            radius.inner,
            ui.line,
            ui.light
          )}
        >
          <span>
            Fix{' '}
            {picked.map((c) => (
              <Chip
                key={c.id}
                tone={severityTone[c.severity]}
                className="font-console-mono mx-0.5 font-normal"
              >
                {c.id}
              </Chip>
            ))}{' '}
            in <span className="text-(--s-text)">{report.service}</span> on
            prod-us-east.
          </span>
          {picked.map((c) => (
            <span
              key={c.id}
              className="font-console-mono truncate text-[11px]"
            >
              {c.pkg} {c.installed} → {c.fixed}
            </span>
          ))}
          <span>Upgrade the package in the image, then open a PR.</span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className={cn(
              'h-8 border px-3 text-[12.5px] font-semibold hover:bg-(--s-fill2)',
              radius.inner,
              ui.line
            )}
          >
            Vulnerabilities
          </button>
          <button
            type="button"
            data-demo="approve"
            onClick={onApprove}
            disabled={picked.length === 0}
            className={cn(
              'flex h-8 items-center gap-1.5 px-3 text-[12.5px] font-semibold disabled:opacity-50',
              radius.inner,
              actionButton
            )}
          >
            <WorkbenchIcon size={12} />
            Approve fix
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ── Compliance reports ──────────────────────────────────────────────── */

function PeopleIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={13}
      height={13}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <circle
        cx="6"
        cy="5.5"
        r="2.5"
      />
      <path d="M1.5 13.5c.6-2.4 2.3-3.6 4.5-3.6s3.9 1.2 4.5 3.6M10.5 3.2a2.5 2.5 0 0 1 0 4.6M12 9.9c1.2.5 2 1.6 2.5 3.6" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={13}
      height={13}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden="true"
    >
      <path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9M2.5 2.5v2.2h2.2M8 5v3.2l2 1.3" />
    </svg>
  )
}

function Compliance({
  s,
  layout,
  onCreate,
}: {
  s: DemoState
  layout: Layout
  onCreate: (name: string) => void
}) {
  const iconButton = cn(
    'flex size-8 shrink-0 items-center justify-center border hover:bg-(--s-fill2)',
    radius.inner,
    ui.line,
    ui.light
  )
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className={cn('overflow-hidden border', radius.card, ui.line)}>
        {generators.map((name) => {
          const done = s.created.includes(name)
          return (
            <div
              key={name}
              className={cn(
                'flex items-center gap-2 border-b px-4 py-2.5 last:border-b-0',
                ui.line
              )}
            >
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {layout !== 'small' && (
                <>
                  <button
                    type="button"
                    aria-label="Manage permissions"
                    title="Manage permissions"
                    className={iconButton}
                  >
                    <PeopleIcon />
                  </button>
                  <button
                    type="button"
                    aria-label="View report history"
                    title="View report history"
                    className={iconButton}
                  >
                    <HistoryIcon />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => !done && onCreate(name)}
                className={cn(
                  'flex h-8 shrink-0 items-center gap-1.5 px-2.5 text-[12px] font-semibold whitespace-nowrap',
                  radius.inner,
                  done
                    ? doneButton
                    : cn('border hover:bg-(--s-fill2)', ui.line, ui.fill)
                )}
              >
                {done && <Check />}
                {done ? 'report.zip' : 'Create report'}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
