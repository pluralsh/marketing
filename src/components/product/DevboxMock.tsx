import { Icon } from '@/components/ui/Icon'
import { cn } from '@/utils/cn'

/*
 * Stylized mocks of the Devbox UI in the Plural console. They follow the real
 * layout (sessions sidebar, transcript, composer, tool rail, terminal and
 * browser tabs) but are simplified for the marketing page.
 */

export const devboxIcons = {
  files:
    'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  pr: 'M8 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M6 7v10 M18 17V9a3 3 0 0 0-3-3h-4 M13 4l-2 2 2 2',
  git: 'M8 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M8 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M6 7v10 M18 9c0 4-6 4-11 8',
  terminal: 'M4 17l6-5-6-5 M12 19h8',
  browser: 'M3 4h18v12H3z M8 20h8 M12 16v4',
  cloud: 'M7 18a4 4 0 0 1-.6-7.96A6 6 0 0 1 17.8 9.2 4.5 4.5 0 0 1 17.5 18z',
  server: 'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',
  chip: 'M7 7h10v10H7z M10 3v4 M14 3v4 M10 17v4 M14 17v4 M3 10h4 M3 14h4 M17 10h4 M17 14h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  globe:
    'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M3 12h18 M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3',
  layers: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
  chevron: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5 9-10',
  plus: 'M12 5v14 M5 12h14',
}

export type DevboxStatus =
  | 'running'
  | 'needsYou'
  | 'snapshotting'
  | 'suspended'
  | 'stopped'

const statusStyles: Record<DevboxStatus, { color: string; label: string }> = {
  running: { color: '#7ffac1', label: 'Running' },
  needsYou: { color: '#ffe08a', label: 'Needs you' },
  snapshotting: { color: '#99d4ff', label: 'Snapshotting' },
  suspended: { color: '#8a8f99', label: 'Suspended' },
  stopped: { color: '#c5c9d2', label: 'Stopped' },
}

/** Lifecycle icon: an outlined square whose inner fill shows the state. */
export function DevboxStatusIcon({
  status,
  size = 14,
}: {
  status: DevboxStatus
  size?: number
}) {
  const { color } = statusStyles[status]
  const dashed = status === 'suspended'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="14"
        height="14"
        rx="3"
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeDasharray={dashed ? '2 2' : undefined}
      />
      {status === 'running' || status === 'stopped' ? (
        <rect
          x="4.5"
          y="4.5"
          width="7"
          height="7"
          fill={color}
        />
      ) : null}
      {status === 'needsYou' && (
        <path
          d="M8 4.5h3.5v7h-7V8H8z"
          fill={color}
        />
      )}
      {status === 'snapshotting' && (
        <rect
          x="8"
          y="4.5"
          width="3.5"
          height="7"
          fill={color}
        />
      )}
    </svg>
  )
}

export function devboxStatusLabel(status: DevboxStatus) {
  return statusStyles[status].label
}

/** Claude and OpenAI marks, from the Plural design system. */
export function ClaudeMark({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 10 10"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#DE7356"
        d="M1.91152 6.48191L3.82798 5.40653L3.86004 5.3128L3.82798 5.261H3.73425L3.41361 5.24127L2.31849 5.21167L1.3689 5.17221L0.4489 5.12288L0.21705 5.07355L0 4.78744L0.0221983 4.64438L0.21705 4.51366L0.495763 4.53833L1.11238 4.58026L2.03731 4.64438L2.7082 4.68385L3.70219 4.78744H3.86004L3.88224 4.72331L3.82798 4.68385L3.78605 4.64438L2.82905 3.9957L1.79313 3.31002L1.25051 2.91538L0.956995 2.7156L0.809006 2.52814L0.744877 2.11871L1.01126 1.8252L1.3689 1.84986L1.46016 1.87453L1.82273 2.15324L2.5972 2.75259L3.60846 3.49747L3.75645 3.62079L3.81565 3.57886L3.82305 3.54927L3.75645 3.43827L3.20643 2.44428L2.6194 1.43303L2.35796 1.01372L2.28889 0.762143C2.26423 0.65855 2.24696 0.572224 2.24696 0.466165L2.55034 0.0542626L2.71806 0L3.12257 0.0542626L3.29275 0.202251L3.54433 0.776942L3.9513 1.68214L4.58272 2.91291L4.76771 3.27795L4.86637 3.61586L4.90336 3.71945H4.96749V3.66026L5.01929 2.96718L5.11548 2.11624L5.20921 1.02112L5.24127 0.712813L5.39419 0.342841L5.69757 0.143056L5.93435 0.256514L6.12921 0.535226L6.10207 0.71528L5.98615 1.46756L5.75923 2.64653L5.61124 3.43581H5.69757L5.79623 3.33715L6.1958 2.80686L6.86668 1.96825L7.16266 1.63528L7.50797 1.26777L7.72995 1.09265H8.14925L8.45756 1.55142L8.31944 2.02498L7.88781 2.57254L7.53017 3.03624L7.01714 3.72685L6.6965 4.27934L6.72609 4.32374L6.80256 4.31634L7.9618 4.06969L8.58829 3.95624L9.33563 3.82798L9.67354 3.98583L9.71054 4.14615L9.57735 4.4742L8.77821 4.67152L7.84094 4.85897L6.44492 5.18948L6.42765 5.20181L6.44738 5.22647L7.07633 5.28567L7.34518 5.30047H8.00373L9.22957 5.39173L9.55022 5.60385L9.7426 5.86283L9.71054 6.06014L9.21724 6.31173L8.55129 6.15387L6.99741 5.7839L6.46465 5.65071H6.39065V5.69511L6.83462 6.12921L7.64856 6.86422L8.66721 7.81135L8.71901 8.04566L8.58829 8.23065L8.45016 8.21092L7.55483 7.53757L7.20952 7.23419L6.42765 6.57564H6.37585V6.6447L6.55591 6.90861L7.50797 8.33917L7.5573 8.77821L7.48824 8.92126L7.24159 9.00759L6.97028 8.95826L6.41285 8.17638L5.83816 7.29585L5.37446 6.50658L5.31773 6.53864L5.04395 9.48609L4.9157 9.63654L4.61972 9.75L4.37307 9.56255L4.24235 9.25917L4.37307 8.65981L4.53093 7.87794L4.65918 7.25639L4.77511 6.48438L4.84417 6.22786L4.83924 6.2106L4.78251 6.218L4.20042 7.01714L3.31495 8.21338L2.61447 8.96319L2.44675 9.02979L2.1557 8.87933L2.18284 8.61049L2.34562 8.37124L3.31495 7.138L3.89951 6.37339L4.27688 5.93189L4.27441 5.86776H4.25221L1.67721 7.54003L1.21844 7.59923L1.02112 7.41424L1.04579 7.11087L1.13951 7.01221L1.91399 6.47945L1.91152 6.48191Z"
      />
    </svg>
  )
}

export function OpenAIMark({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-0.17090198558635983 0.482230148717937 41.14235318283891 40.0339509076386"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#fff"
        d="M37.532 16.87a9.963 9.963 0 0 0-.856-8.184 10.078 10.078 0 0 0-10.855-4.835A9.964 9.964 0 0 0 18.306.5a10.079 10.079 0 0 0-9.614 6.977 9.967 9.967 0 0 0-6.664 4.834 10.08 10.08 0 0 0 1.24 11.817 9.965 9.965 0 0 0 .856 8.185 10.079 10.079 0 0 0 10.855 4.835 9.965 9.965 0 0 0 7.516 3.35 10.078 10.078 0 0 0 9.617-6.981 9.967 9.967 0 0 0 6.663-4.834 10.079 10.079 0 0 0-1.243-11.813zM22.498 37.886a7.474 7.474 0 0 1-4.799-1.735c.061-.033.168-.091.237-.134l7.964-4.6a1.294 1.294 0 0 0 .655-1.134V19.054l3.366 1.944a.12.12 0 0 1 .066.092v9.299a7.505 7.505 0 0 1-7.49 7.496zM6.392 31.006a7.471 7.471 0 0 1-.894-5.023c.06.036.162.099.237.141l7.964 4.6a1.297 1.297 0 0 0 1.308 0l9.724-5.614v3.888a.12.12 0 0 1-.048.103l-8.051 4.649a7.504 7.504 0 0 1-10.24-2.744zM4.297 13.62A7.469 7.469 0 0 1 8.2 10.333c0 .068-.004.19-.004.274v9.201a1.294 1.294 0 0 0 .654 1.132l9.723 5.614-3.366 1.944a.12.12 0 0 1-.114.01L7.04 23.856a7.504 7.504 0 0 1-2.743-10.237zm27.658 6.437l-9.724-5.615 3.367-1.943a.121.121 0 0 1 .113-.01l8.052 4.648a7.498 7.498 0 0 1-1.158 13.528v-9.476a1.293 1.293 0 0 0-.65-1.132zm3.35-5.043c-.059-.037-.162-.099-.236-.141l-7.965-4.6a1.298 1.298 0 0 0-1.308 0l-9.723 5.614v-3.888a.12.12 0 0 1 .048-.103l8.05-4.645a7.497 7.497 0 0 1 11.135 7.763zm-21.063 6.929l-3.367-1.944a.12.12 0 0 1-.065-.092v-9.299a7.497 7.497 0 0 1 12.293-5.756 6.94 6.94 0 0 0-.236.134l-7.965 4.6a1.294 1.294 0 0 0-.654 1.132l-.006 11.225zm1.829-3.943l4.33-2.501 4.332 2.5v5l-4.331 2.5-4.331-2.5V18z"
      />
    </svg>
  )
}

const railItems = [
  { key: 'files', label: 'Files' },
  { key: 'pr', label: 'Pull requests' },
  { key: 'git', label: 'Changes' },
  { key: 'terminal', label: 'Terminal' },
  { key: 'browser', label: 'Browser' },
] as const

type RailKey = (typeof railItems)[number]['key']

/** The tab strip above the Devbox tool panes. */
function ToolTabs({
  active,
  right,
}: {
  active: RailKey
  right?: React.ReactNode
}) {
  return (
    <div className="border-code-line flex items-center gap-1 border-b px-3 py-2">
      {railItems.map((item) =>
        item.key === active ? (
          <span
            key={item.key}
            className="border-code-line bg-code-panel text-code-text flex items-center gap-2 rounded-xs border px-2.5 py-1 font-sans text-xs"
          >
            <Icon
              path={devboxIcons[item.key]}
              size={14}
            />
            {item.label}
          </span>
        ) : (
          <span
            key={item.key}
            className={cn(
              'px-2 py-1',
              item.key === 'git' ? 'text-syntax-green' : 'text-code-muted'
            )}
          >
            <Icon
              path={devboxIcons[item.key]}
              size={14}
            />
          </span>
        )
      )}
      {right && <span className="ml-auto">{right}</span>}
    </div>
  )
}

function PaneFrame({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'bg-code text-code-text border-code-line shadow-window flex flex-col overflow-hidden rounded-sm border font-mono text-[12px] leading-[1.6]',
        className
      )}
    >
      {children}
    </div>
  )
}

const sessions = [
  {
    group: 'Running',
    count: 2,
    items: [
      {
        title: 'Fuzz the ledger parser for 4h',
        harness: 'Claude Code',
        when: '3h ago',
        active: true,
      },
      {
        title: 'Upgrade payments-api to Go 1.25',
        harness: 'Codex',
        when: '12m ago',
      },
    ],
  },
  {
    group: 'Completed',
    count: 1,
    items: [
      {
        title: 'Fix flaky checkout e2e test',
        harness: 'OpenCode',
        when: '2h ago',
      },
    ],
  },
]

/** The main Devbox view: sessions sidebar, transcript, and composer. */
export function DevboxSessionMock() {
  return (
    <PaneFrame className="font-sans text-[13px]">
      <div className="border-code-line text-code-muted flex flex-wrap items-center gap-2 border-b px-4 py-2.5 text-xs">
        {['all projects', 'workbenches', 'payments', 'devboxes'].map(
          (crumb) => (
            <span
              key={crumb}
              className="flex items-center gap-2"
            >
              {crumb}
              <span className="text-code-line">/</span>
            </span>
          )
        )}
        <span className="text-code-text">fancy-river</span>
      </div>
      <div className="flex min-h-[460px]">
        <aside className="border-code-line hidden w-[250px] shrink-0 flex-col gap-3 border-r p-3 md:flex">
          <div className="border-code-line bg-code-panel flex items-center gap-2 rounded-xs border px-3 py-2">
            <DevboxStatusIcon status="running" />
            <span className="text-code-text">fancy-river</span>
            <Icon
              path={devboxIcons.chevron}
              size={14}
              className="text-code-muted ml-auto"
            />
          </div>
          <div className="text-code-muted flex items-center justify-between px-1 text-xs">
            <span>Sessions</span>
            <span className="text-code-dim">+ New session</span>
          </div>
          {sessions.map((group) => (
            <div
              key={group.group}
              className="flex flex-col gap-1"
            >
              <div className="bg-code-panel text-code-text flex items-center gap-2 rounded-xs px-3 py-1.5 text-xs">
                {group.group === 'Running' ? (
                  <span className="border-syntax-violet size-3 animate-spin rounded-full border-2 border-r-transparent" />
                ) : (
                  <Icon
                    path={devboxIcons.check}
                    size={12}
                    className="text-syntax-green"
                  />
                )}
                {group.group}
                <span className="text-code-muted">{group.count}</span>
              </div>
              {group.items.map((item) => (
                <div
                  key={item.title}
                  className={cn(
                    'rounded-xs px-3 py-2',
                    'active' in item && item.active && 'bg-code-line/60'
                  )}
                >
                  <div className="text-code-text truncate">{item.title}</div>
                  <div className="text-code-muted flex items-center gap-1.5 text-[11px]">
                    {item.harness === 'Claude Code' ? (
                      <ClaudeMark size={10} />
                    ) : item.harness === 'Codex' ? (
                      <OpenAIMark size={10} />
                    ) : null}
                    {item.harness} · {item.when}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-code-line text-code-muted flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2.5 text-xs">
            <span className="text-code-text text-[13px]">
              devbox-vm / fancy-river
            </span>
            <span>Up 3h 14m</span>
            <span className="hidden sm:inline">4 CPU · 12Gi · 50Gi</span>
            <span>2 sessions running</span>
          </div>

          <div className="flex flex-1 flex-col gap-3 px-4 py-4 sm:px-5">
            <div className="border-code-line bg-code-panel text-code-text ml-auto max-w-[85%] rounded-xs border px-3.5 py-2.5">
              Fuzz the ledger parser for 4 hours. Fix anything it finds and open
              a PR when it’s done.
            </div>
            <p className="text-code-dim m-0">
              Three hours in, the fuzzer has found one crasher:
            </p>
            <ul className="text-code-dim m-0 flex list-disc flex-col gap-1 pl-5">
              <li>
                <span className="text-code-text">Cause:</span> an amount of{' '}
                <code className="bg-code-panel rounded-xs px-1 font-mono text-[12px]">
                  -0.00
                </code>{' '}
                panics in{' '}
                <code className="font-mono text-[12px]">parseAmount</code>
              </li>
              <li>
                <span className="text-code-text">Fix:</span> normalize negative
                zero before conversion, with a regression test
              </li>
            </ul>
            <div className="border-code-line overflow-hidden rounded-xs border font-mono text-[12px]">
              <div className="border-code-line border-b px-3 py-2">
                <span className="text-code-muted">$ </span>
                <span className="text-syntax-amber">go test</span>{' '}
                <span className="text-syntax-violet">-fuzz</span>
                =FuzzLedgerParse{' '}
                <span className="text-syntax-violet">-fuzztime</span>=4h
                ./ledger
              </div>
              <div className="text-code-dim px-3 py-2">
                fuzz: elapsed: 3h12m, execs: 418M, new interesting: 37
              </div>
            </div>
            <p className="text-code-dim m-0">
              The fix is committed. I’ll let the fuzzer run the full 4 hours,
              then open the pull request.
            </p>
          </div>

          <div className="border-code-line m-3 mt-0 rounded-xs border p-3">
            <div className="text-code-muted pb-3">
              Message the agent, / for commands or @ for files
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="border-code-line text-code-dim flex items-center gap-1.5 rounded-xs border px-2 py-1">
                <ClaudeMark size={11} />
                Claude Code
              </span>
              <span className="border-code-line text-code-dim hidden items-center gap-1.5 rounded-xs border px-2 py-1 sm:flex">
                claude-opus-5-5
              </span>
              <span className="border-code-line text-code-dim flex items-center gap-1.5 rounded-xs border px-2 py-1">
                <span
                  aria-hidden="true"
                  className="flex gap-px"
                >
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="bg-syntax-amber h-2.5 w-[3px]"
                    />
                  ))}
                </span>
                Autonomy
              </span>
            </div>
          </div>
        </div>

        <div className="border-code-line text-code-muted hidden flex-col items-center gap-4 border-l px-3 py-4 sm:flex">
          {railItems.map((item) => (
            <Icon
              key={item.key}
              path={devboxIcons[item.key]}
              size={16}
              className={item.key === 'git' ? 'text-syntax-green' : undefined}
            />
          ))}
        </div>
      </div>
    </PaneFrame>
  )
}

const repos = [
  'AGENTS.md',
  'ledger-sdk',
  'payments-api',
  'payments-web',
  'infra-gitops',
  'docker-compose.yml',
]

/** The Devbox terminal tab: a shell in the multi-repo workspace. */
export function DevboxTerminalMock({ className }: { className?: string }) {
  return (
    <PaneFrame className={className}>
      <ToolTabs
        active="terminal"
        right={
          <span className="border-code-line text-syntax-green rounded-xs border px-2 py-0.5 font-sans text-[11px]">
            connected
          </span>
        }
      />
      <div className="border-code-line flex gap-1 border-b px-3 py-1.5 text-[11px]">
        <span className="border-syntax-violet/60 text-code-dim rounded-xs border px-2 py-0.5">
          ›_ zsh dev
        </span>
        <span className="text-code-muted px-2 py-0.5">›_ zsh dev</span>
      </div>
      <div className="flex flex-1 flex-col gap-0.5 bg-black p-4">
        <div>
          <span className="text-syntax-green">→</span>{' '}
          <span className="text-syntax-teal">~</span> ls
        </div>
        <div className="grid grid-cols-2 gap-x-6">
          {repos.map((repo) => (
            <span
              key={repo}
              className={
                repo.includes('.')
                  ? repo === 'AGENTS.md'
                    ? 'text-code-text'
                    : 'text-syntax-teal'
                  : 'text-[#8b8ff9]'
              }
            >
              {repo}
            </span>
          ))}
        </div>
        <div className="mt-2">
          <span className="text-syntax-green">→</span>{' '}
          <span className="text-syntax-teal">~</span> docker compose up -d
        </div>
        {['postgres', 'redis', 'payments-api', 'payments-web'].map((svc) => (
          <div
            key={svc}
            className="text-code-dim"
          >
            ✔ Container {svc}{' '}
            <span className="text-syntax-green">Started</span>
          </div>
        ))}
        <div className="mt-2">
          <span className="text-syntax-green">→</span>{' '}
          <span className="text-syntax-teal">~</span>{' '}
          <span className="bg-code-dim inline-block h-3.5 w-1.5 align-middle" />
        </div>
      </div>
    </PaneFrame>
  )
}

/** The Devbox browser tab: a real browser streamed from the VM. */
export function DevboxBrowserMock({ className }: { className?: string }) {
  return (
    <PaneFrame className={className}>
      <ToolTabs active="browser" />
      <div className="flex flex-1 items-center bg-[radial-gradient(#2a2e37_1px,transparent_1px)] bg-size-[10px_10px] p-4 sm:p-6">
        <div className="w-full overflow-hidden rounded-[6px] font-sans shadow-lg">
          <div className="flex items-center gap-2 bg-[#dbe4f7] px-3 pt-2">
            <span className="rounded-t-[6px] bg-white px-3 py-1.5 text-[11px] text-[#1f2937]">
              localhost:3000/checkout
            </span>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-1.5">
            <span className="text-[13px] text-[#6b7280]">← → ⟳</span>
            <span className="flex-1 rounded-full border border-[#3b5bdb] px-3 py-0.5 text-[11px] text-[#1f2937]">
              localhost:3000/checkout
            </span>
          </div>
          <div className="flex flex-col gap-2.5 bg-[#1d1f25] p-4">
            <div className="text-code-text text-sm">Checkout</div>
            {[
              ['Ledger Pro · annual', '$1,200.00'],
              ['Tax', '$96.00'],
            ].map(([item, price]) => (
              <div
                key={item}
                className="border-code-line text-code-dim flex justify-between border-b pb-2 text-xs"
              >
                <span>{item}</span>
                <span>{price}</span>
              </div>
            ))}
            <div className="flex items-center justify-between">
              <span className="text-code-text text-xs">Total $1,296.00</span>
              <span className="bg-accent rounded-[4px] px-3 py-1 text-xs text-white">
                Pay now
              </span>
            </div>
          </div>
        </div>
      </div>
    </PaneFrame>
  )
}

const devboxList: {
  name: string
  task: string
  status: DevboxStatus
  meta: string
}[] = [
  {
    name: 'fancy-river',
    task: 'Fuzz the ledger parser',
    status: 'running',
    meta: '3h 14m',
  },
  {
    name: 'quiet-harbor',
    task: 'Migrate billing to Postgres 17',
    status: 'running',
    meta: '1h 02m',
  },
  {
    name: 'bold-meadow',
    task: 'Rotate staging certificates',
    status: 'needsYou',
    meta: 'approval',
  },
  {
    name: 'still-canyon',
    task: 'Load test checkout service',
    status: 'snapshotting',
    meta: 'saving',
  },
]

const autonomyLevels = [
  { label: 'Manual', body: 'Ask before every action' },
  { label: 'Auto', body: 'Reviewer approves safe actions' },
  { label: 'Full', body: 'Approve everything' },
]

const egress = [
  { host: 'github.com', allow: true },
  { host: 'proxy.golang.org', allow: true },
  { host: 'registry-1.docker.io', allow: true },
  { host: '*', allow: false },
]

/** Devbox list with lifecycle states, the autonomy picker, and egress policy. */
export function DevboxFleetMock() {
  return (
    <PaneFrame>
      <div className="border-code-line text-code-muted flex items-center justify-between border-b px-4 py-2.5 font-sans text-xs">
        <span className="text-code-text text-[13px]">Devboxes</span>
        <span>2 running · 1 awaiting approval</span>
      </div>
      {devboxList.map((box) => (
        <div
          key={box.name}
          className="border-code-line flex items-center gap-3 border-b px-4 py-2.5"
        >
          <DevboxStatusIcon status={box.status} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-code-text">{box.name}</span>
            <span className="text-code-muted truncate font-sans text-[11px]">
              {box.task}
            </span>
          </span>
          <span className="text-code-muted text-[11px]">
            {devboxStatusLabel(box.status)} · {box.meta}
          </span>
        </div>
      ))}
      <div className="border-code-line border-b px-4 py-3">
        <div className="text-code-muted pb-2 font-sans text-[11px] uppercase">
          Autonomy · per session
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {autonomyLevels.map((level, i) => (
            <div
              key={level.label}
              className={cn(
                'flex flex-col gap-1 rounded-xs border px-2.5 py-2',
                i === 1
                  ? 'border-syntax-amber/60 bg-code-panel'
                  : 'border-code-line'
              )}
            >
              <span className="text-code-text flex items-center gap-2 font-sans text-xs">
                <span
                  aria-hidden="true"
                  className="flex gap-px"
                >
                  {Array.from({ length: i + 1 }, (_, b) => (
                    <span
                      key={b}
                      className="bg-syntax-amber h-2.5 w-[3px]"
                    />
                  ))}
                </span>
                {level.label}
              </span>
              <span className="text-code-muted font-sans text-[10.5px] leading-snug">
                {level.body}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-code-panel px-4 py-3">
        <div className="text-code-muted flex items-center gap-2 pb-2 font-sans text-[11px] uppercase">
          <Icon
            path={devboxIcons.shield}
            size={13}
          />
          Egress policy · fancy-river
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {egress.map((rule) => (
            <span
              key={rule.host}
              className={cn(
                'rounded-xs border px-2 py-0.5',
                rule.allow
                  ? 'border-syntax-green/40 text-syntax-green'
                  : 'border-syntax-pink/40 text-syntax-pink'
              )}
            >
              {rule.allow ? 'allow' : 'deny'} {rule.host}
            </span>
          ))}
        </div>
      </div>
    </PaneFrame>
  )
}

const harnessOptions = [
  {
    name: 'Claude Code',
    mark: <ClaudeMark size={12} />,
    auth: 'Claude subscription',
  },
  {
    name: 'Codex',
    mark: <OpenAIMark size={12} />,
    auth: 'ChatGPT subscription',
  },
  { name: 'OpenCode', auth: 'API key' },
  { name: 'Pi', auth: 'API key' },
  { name: 'Gemini CLI', auth: 'API key' },
]

/** The composer's harness picker, open. */
export function HarnessPickerMock() {
  return (
    <PaneFrame className="font-sans text-[13px]">
      <div className="p-3">
        <div className="border-code-line bg-code-panel overflow-hidden rounded-xs border">
          <div className="text-code-muted border-code-line border-b px-3 py-2 text-[11px] uppercase">
            Harness
          </div>
          {harnessOptions.map((option, i) => (
            <div
              key={option.name}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2',
                i === 0 && 'bg-code-line/60'
              )}
            >
              <span className="flex w-3 justify-center">
                {option.mark ?? (
                  <span className="bg-code-muted size-1.5 rounded-full" />
                )}
              </span>
              <span className="text-code-text">{option.name}</span>
              <span className="text-code-muted ml-auto text-xs">
                {option.auth}
              </span>
              {i === 0 ? (
                <Icon
                  path={devboxIcons.check}
                  size={13}
                  className="text-syntax-green"
                />
              ) : (
                <span className="w-[13px]" />
              )}
            </div>
          ))}
        </div>
        <div className="border-code-line mt-3 rounded-xs border p-3">
          <div className="text-code-muted pb-3">Message the agent…</div>
          <div className="flex flex-wrap gap-1.5 text-xs">
            <span className="border-syntax-violet/60 text-code-dim flex items-center gap-1.5 rounded-xs border px-2 py-1">
              <ClaudeMark size={11} />
              Claude Code
              <Icon
                path={devboxIcons.chevron}
                size={12}
              />
            </span>
            <span className="border-code-line text-code-dim rounded-xs border px-2 py-1">
              claude-opus-5-5
            </span>
            <span className="border-code-line text-code-dim rounded-xs border px-2 py-1">
              Effort: Default
            </span>
          </div>
        </div>
      </div>
    </PaneFrame>
  )
}

const toolCalls = [
  {
    source: 'prometheus',
    call: 'metrics',
    detail: 'p99 latency for payments-api, last 24h',
    result: '412ms, up 3.1x since 09:40',
  },
  {
    source: 'loki',
    call: 'logs',
    detail: '“decimal: negative zero” in prod',
    result: '1,284 matches on 3 pods',
  },
  {
    source: 'plural',
    call: 'service',
    detail: 'payments-api on prod-us-east',
    result: 'v1.42.0, deployed 09:38',
  },
  {
    source: 'gitops',
    call: 'history',
    detail: 'changes in that deploy',
    result: 'PR #1301: new ledger parser',
  },
]

/** An agent in a Devbox calling Workbench tools directly. */
export function WorkbenchContextMock() {
  return (
    <PaneFrame>
      <div className="border-code-line text-code-muted flex items-center justify-between border-b px-4 py-2.5 font-sans text-xs">
        <span className="text-code-text text-[13px]">Workbench tools</span>
        <span>inherited from payments</span>
      </div>
      <div className="flex flex-col gap-3 p-4">
        {toolCalls.map((tool) => (
          <div
            key={tool.source}
            className="border-code-line rounded-xs border"
          >
            <div className="border-code-line flex flex-wrap gap-x-2 border-b px-3 py-1.5">
              <span className="text-syntax-teal">{tool.source}</span>
              <span className="text-code-muted">›</span>
              <span className="text-syntax-violet">{tool.call}</span>
              <span className="text-code-dim font-sans">{tool.detail}</span>
            </div>
            <div className="text-code-dim px-3 py-1.5">
              <span className="text-syntax-green">✓ </span>
              {tool.result}
            </div>
          </div>
        ))}
      </div>
    </PaneFrame>
  )
}
const clusters = [
  { distro: 'Amazon EKS', where: 'AWS · us-east-1', logo: 'eks', boxes: 6 },
  { distro: 'Google GKE', where: 'GCP · europe-west1', logo: 'gke', boxes: 4 },
  { distro: 'Azure AKS', where: 'Azure · eastus', logo: 'aks', boxes: 5 },
  { distro: 'k3s', where: 'On-prem · edge', logo: 'k3s', boxes: 3 },
]

const boxStates: DevboxStatus[] = [
  'running',
  'running',
  'suspended',
  'running',
  'needsYou',
  'snapshotting',
]

function PluralMark({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 6 64 66"
      aria-hidden="true"
      className="fill-logo-mark shrink-0"
    >
      <path d="M31.82 51.34a12.04 12.04 0 1 0 0-24.07 12.04 12.04 0 0 0 0 24.07z" />
      <path d="M20.06 71.31v-9.87h31.85a2.04 2.04 0 0 0 2.03-2.05V7.31H64v59.92c0 4.08-4.3 4.08-4.3 4.08z" />
      <path d="M43.94 7.31v9.87H12.09a2.04 2.04 0 0 0-2.03 2.05v52.08H0V11.39c0-4.08 4.3-4.08 4.3-4.08z" />
    </svg>
  )
}

/** Self-hosted control plane managing Devbox clusters in any environment. */
export function SelfHostedDiagram() {
  return (
    <div className="border-line-strong bg-surface rounded-sm border p-4 font-mono text-[12px] sm:p-5">
      <div className="text-muted mb-3 flex items-center gap-2 text-[11px] uppercase">
        <Icon
          path={devboxIcons.shield}
          size={13}
        />
        Your network
      </div>

      <div className="border-accent/50 bg-accent-tint flex items-center gap-3 rounded-xs border px-3 py-2.5">
        <PluralMark size={22} />
        <span className="flex flex-col">
          <span className="text-ink">Plural control plane</span>
          <span className="text-muted text-[11px]">
            Console · API · Workbenches
          </span>
        </span>
        <span className="text-accent-ink ml-auto text-[11px]">self-hosted</span>
      </div>

      <div
        aria-hidden="true"
        className="text-muted flex items-center justify-center gap-2 py-1.5 text-[10.5px]"
      >
        <span className="border-accent/40 h-4 border-l border-dashed" />
        manages
        <span className="border-accent/40 h-4 border-l border-dashed" />
      </div>

      <div className="border-line-strong rounded-xs border border-dashed p-2.5">
        <div className="flex items-center gap-2 px-0.5 pb-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/distros/k8s.svg"
            alt=""
            width={18}
            height={18}
          />
          <span className="text-ink">Your Kubernetes clusters</span>
          <span className="text-muted hidden text-[11px] sm:inline">
            · any cloud, data center, or edge
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {clusters.map((cluster) => (
            <div
              key={cluster.distro}
              className="border-line-strong bg-canvas flex flex-col gap-2.5 rounded-xs border p-2.5"
            >
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/distros/${cluster.logo}.svg`}
                  alt=""
                  width={26}
                  height={26}
                  className="shrink-0"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="text-ink">{cluster.distro}</span>
                  <span className="text-muted truncate text-[11px]">
                    {cluster.where}
                  </span>
                </span>
              </div>
              <div className="bg-code border-code-line flex flex-col gap-2 rounded-xs border p-2">
                <span className="text-code-dim text-[10.5px]">
                  Plural + Agent Substrate
                </span>
                <div
                  className="flex flex-wrap gap-1.5"
                  aria-label={`${cluster.boxes} Devboxes`}
                >
                  {boxStates.slice(0, cluster.boxes).map((state, i) => (
                    <DevboxStatusIcon
                      key={i}
                      status={state}
                      size={13}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-muted mt-3 flex items-center gap-2 text-[11px]">
        <span className="bg-code rounded-[3px] p-0.5">
          <DevboxStatusIcon
            status="running"
            size={10}
          />
        </span>
        one Devbox, each in its own microVM
      </div>
    </div>
  )
}
