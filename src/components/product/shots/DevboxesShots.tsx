'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import {
  CliIcon,
  KubernetesAltIcon,
  MonitorIcon,
  PrOpenIcon,
} from '../consoleIcons'
import { LokiLogo, PrometheusLogo } from '../integrationLogos'
import {
  actionButton,
  AgentAvatar,
  agentFrame,
  Card,
  Check,
  Chip,
  Connector,
  doneButton,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the Devboxes page. Built on the shot kit; see
 * docs/product-shots.md. The fuzzing session, fancy-river, the checkout page
 * and the cluster list carry over from the page's earlier mocks and are
 * illustrative; the Workbench tool calls use the Workbenches demo
 * (demo-workbench, flow-test-stateless on demo-prod, PR #232).
 */

type ShotProps = { theme?: ShotTheme }

/* ── Small shared pieces ─────────────────────────────────────────────── */

/** Claude mark from the Plural design system, in its brand color. */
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

/** OpenAI mark; follows the theme's text color. */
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
        fill="currentColor"
        d="M37.532 16.87a9.963 9.963 0 0 0-.856-8.184 10.078 10.078 0 0 0-10.855-4.835A9.964 9.964 0 0 0 18.306.5a10.079 10.079 0 0 0-9.614 6.977 9.967 9.967 0 0 0-6.664 4.834 10.08 10.08 0 0 0 1.24 11.817 9.965 9.965 0 0 0 .856 8.185 10.079 10.079 0 0 0 10.855 4.835 9.965 9.965 0 0 0 7.516 3.35 10.078 10.078 0 0 0 9.617-6.981 9.967 9.967 0 0 0 6.663-4.834 10.079 10.079 0 0 0-1.243-11.813zM22.498 37.886a7.474 7.474 0 0 1-4.799-1.735c.061-.033.168-.091.237-.134l7.964-4.6a1.294 1.294 0 0 0 .655-1.134V19.054l3.366 1.944a.12.12 0 0 1 .066.092v9.299a7.505 7.505 0 0 1-7.49 7.496zM6.392 31.006a7.471 7.471 0 0 1-.894-5.023c.06.036.162.099.237.141l7.964 4.6a1.297 1.297 0 0 0 1.308 0l9.724-5.614v3.888a.12.12 0 0 1-.048.103l-8.051 4.649a7.504 7.504 0 0 1-10.24-2.744zM4.297 13.62A7.469 7.469 0 0 1 8.2 10.333c0 .068-.004.19-.004.274v9.201a1.294 1.294 0 0 0 .654 1.132l9.723 5.614-3.366 1.944a.12.12 0 0 1-.114.01L7.04 23.856a7.504 7.504 0 0 1-2.743-10.237zm27.658 6.437l-9.724-5.615 3.367-1.943a.121.121 0 0 1 .113-.01l8.052 4.648a7.498 7.498 0 0 1-1.158 13.528v-9.476a1.293 1.293 0 0 0-.65-1.132zm3.35-5.043c-.059-.037-.162-.099-.236-.141l-7.965-4.6a1.298 1.298 0 0 0-1.308 0l-9.723 5.614v-3.888a.12.12 0 0 1 .048-.103l8.05-4.645a7.497 7.497 0 0 1 11.135 7.763zm-21.063 6.929l-3.367-1.944a.12.12 0 0 1-.065-.092v-9.299a7.497 7.497 0 0 1 12.293-5.756 6.94 6.94 0 0 0-.236.134l-7.965 4.6a1.294 1.294 0 0 0-.654 1.132l-.006 11.225zm1.829-3.943l4.33-2.501 4.332 2.5v5l-4.331 2.5-4.331-2.5V18z"
      />
    </svg>
  )
}

/** Icon tile for a card header. */
function Tile({ children }: React.PropsWithChildren) {
  return (
    <span
      className={cn(
        'flex size-6 shrink-0 items-center justify-center',
        radius.inner,
        ui.fillTwo
      )}
    >
      {children}
    </span>
  )
}

function CardHeader({
  icon,
  title,
  sub,
  right,
}: {
  icon: React.ReactNode
  title: string
  sub?: string
  right?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
      {icon}
      <span className="shrink-0 font-semibold">{title}</span>
      {sub && (
        <span className={cn('min-w-0 truncate text-[12px]', ui.xlight)}>
          {sub}
        </span>
      )}
      {right && <span className="ml-auto flex shrink-0">{right}</span>}
    </div>
  )
}

/**
 * Card footer: where things are on the left, the next step on the right
 * (muted with a spinner while it runs, action-colored with an arrow once
 * it's ready). Same pattern as StatusRow in AgentFlowPanels.
 */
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
        'flex items-center justify-between gap-3 border-t px-4 py-3 text-[12px]',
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

/** Framed code well: command in a shaded header strip, output below. */
function CodeWell({
  command,
  children,
}: React.PropsWithChildren<{ command: string }>) {
  return (
    <div
      className={cn(
        'font-console-mono overflow-hidden border bg-(--s-well) text-[11px] leading-[1.7]',
        radius.inner,
        ui.line
      )}
    >
      <div className={cn('truncate border-b px-3 py-1.5', ui.line, ui.fillTwo)}>
        <span className={ui.xlight}>$ </span>
        {command}
      </div>
      <div className="px-3 py-2">{children}</div>
    </div>
  )
}

/* ── Hero: a long-running session ────────────────────────────────────── */

const fuzzElapsed = ['3h 10m', '3h 11m', '3h 12m', '3h 12m']
const fuzzExecs = ['409M', '413M', '418M', '418M']

/**
 * Hero: you hand off a four-hour fuzz run; the agent keeps going in its
 * Devbox, finds a crasher, commits the fix and keeps fuzzing.
 */
export function DevboxSessionShot({ theme = 'dark' }: ShotProps) {
  // 0 fuzzing, 1 crasher found, 2 fix committed, 3 still fuzzing to 4h
  const { ref, phase } = useLoopPhase(3, { stepMs: 1100 })

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="min-h-[440px]"
    >
      <Card>
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <span className={cn('text-[12px]', ui.xlight)}>Your task</span>
          <Chip>
            <ClaudeMark size={11} /> Claude Code
          </Chip>
        </div>
        <p className="m-0 px-4 pt-1.5 pb-3.5 leading-snug">
          Fuzz the ledger parser for 4 hours. Fix anything it finds and open a
          PR when it’s done.
        </p>
      </Card>
      <Connector />
      <Card className={agentFrame}>
        <CardHeader
          icon={
            <Tile>
              <ClaudeMark size={13} />
            </Tile>
          }
          title="fancy-river"
          sub="Devbox"
          right={
            <Chip tone="info">
              <Spinner /> Running
            </Chip>
          }
        />
        <div className="flex flex-col gap-3 px-4 py-3.5">
          <CodeWell command="go test -fuzz=FuzzLedgerParse -fuzztime=4h ./ledger">
            <div className={cn('truncate', ui.light)}>
              elapsed: {fuzzElapsed[phase]}, execs: {fuzzExecs[phase]}
            </div>
          </CodeWell>
          <div className="flex flex-col gap-2">
            <Reveal
              show={phase >= 1}
              className="flex min-w-0 items-center gap-2"
            >
              <Check />
              <span className="truncate">
                Crasher found:{' '}
                <span className="font-console-mono text-[11px]">-0.00</span> in{' '}
                <span className="font-console-mono text-[11px]">
                  parseAmount
                </span>
              </span>
            </Reveal>
            <Reveal
              show={phase >= 2}
              className="flex min-w-0 items-center gap-2"
            >
              <Check />
              <span className="truncate">
                Fix and regression test committed
              </span>
            </Reveal>
          </div>
        </div>
        <StatusRow
          icon={<Spinner />}
          status="Fuzzing for the full 4 hours"
          next="PR in 4h"
          pending
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Full dev environment ────────────────────────────────────────────── */

const containers = ['postgres', 'redis', 'payments-api', 'payments-web']

/** Terminal: the agent brings up the full Compose stack inside its VM. */
export function DevboxTerminalShot({ theme = 'light' }: ShotProps) {
  // each container starts in turn, then the stack is up
  const { ref, phase } = useLoopPhase(containers.length + 1, { stepMs: 700 })
  const up = phase > containers.length

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="h-full min-h-[380px]"
    >
      <Card>
        <CardHeader
          icon={
            <Tile>
              <CliIcon size={12} />
            </Tile>
          }
          title="Terminal"
          right={<Chip tone="success">Connected</Chip>}
        />
        <div className="px-4 py-3.5">
          <CodeWell command="docker compose up -d">
            <div className="flex flex-col gap-1.5">
              {containers.map((name, i) => {
                const started = phase > i
                return (
                  <div
                    key={name}
                    className="flex items-center gap-3"
                  >
                    <span className={cn('min-w-0 flex-1 truncate', ui.light)}>
                      {name}
                    </span>
                    <Chip
                      tone={started ? 'success' : 'neutral'}
                      className="font-console w-[76px] justify-center"
                    >
                      {started ? 'Started' : 'Waiting'}
                    </Chip>
                  </div>
                )
              })}
            </div>
          </CodeWell>
        </div>
        <StatusRow
          icon={up ? <Check /> : <Spinner />}
          status={up ? 'Stack is up' : 'Starting containers'}
          strong={up}
          next={up ? 'Running e2e tests' : undefined}
          pending
        />
      </Card>
    </SnippetStage>
  )
}

const checkoutRows = [
  ['Ledger Pro, annual', '$1,200.00'],
  ['Tax', '$96.00'],
]

/** Browser: the agent clicks through the checkout it just changed. */
export function DevboxBrowserShot({ theme = 'light' }: ShotProps) {
  // 0 page loads, 1 Pay now pressed, 2 payment succeeds
  const { ref, phase } = useLoopPhase(2, { stepMs: 1000 })
  const paid = phase >= 2

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
      className="h-full min-h-[380px]"
    >
      <Card>
        <CardHeader
          icon={
            <Tile>
              <MonitorIcon size={12} />
            </Tile>
          }
          title="Browser"
          right={<Chip>localhost:3000</Chip>}
        />
        <div className="px-4 py-3.5">
          <div className={cn('overflow-hidden border', radius.inner, ui.line)}>
            <div
              className={cn(
                'font-console-mono truncate border-b px-3 py-1.5 text-[11px]',
                ui.line,
                ui.fillTwo,
                ui.xlight
              )}
            >
              localhost:3000/checkout
            </div>
            <div className="flex flex-col gap-2 px-3 py-3 text-[12px]">
              <span className="text-[13px] font-semibold">Checkout</span>
              {checkoutRows.map(([item, price]) => (
                <span
                  key={item}
                  className={cn(
                    'flex justify-between gap-3 border-b pb-2',
                    ui.line
                  )}
                >
                  <span className={cn('truncate', ui.light)}>{item}</span>
                  <span className="shrink-0">{price}</span>
                </span>
              ))}
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold whitespace-nowrap">
                  Total $1,296.00
                </span>
                <motion.span
                  initial={false}
                  animate={{ scale: phase === 1 ? [1, 0.94, 1] : 1 }}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    'inline-flex min-h-7 shrink-0 items-center gap-1.5 px-3 font-semibold whitespace-nowrap transition-colors',
                    radius.inner,
                    paid ? doneButton : actionButton
                  )}
                >
                  {paid && <Check />}
                  {paid ? 'Paid' : 'Pay now'}
                </motion.span>
              </span>
            </div>
          </div>
        </div>
        <StatusRow
          icon={paid ? <Check /> : <Spinner />}
          status={paid ? 'Checkout works end to end' : 'Testing checkout'}
          strong={paid}
          next={paid ? 'Open PR' : undefined}
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Safe autonomy ───────────────────────────────────────────────────── */

const autonomyLevels = ['Manual', 'Auto', 'Full']

const actions = [
  {
    command: 'go test -fuzz ./ledger',
    why: 'Safe action, reviewer approved',
    tone: 'success',
    label: 'Approved',
  },
  {
    command: 'go mod download',
    why: 'proxy.golang.org is allowed',
    tone: 'success',
    label: 'Approved',
  },
  {
    command: 'curl pastebin.com',
    why: 'Not on the egress allow list',
    tone: 'danger',
    label: 'Blocked',
  },
] as const

/**
 * Safe autonomy: on Auto, a reviewer approves the safe actions while the
 * sandbox's egress policy blocks hosts the task doesn't need.
 */
export function DevboxAutonomyShot({ theme = 'dark' }: ShotProps) {
  // each action appears checking, then resolves
  const { ref, phase } = useLoopPhase(actions.length * 2, { stepMs: 750 })

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card className={agentFrame}>
        <CardHeader
          icon={
            <Tile>
              <ClaudeMark size={13} />
            </Tile>
          }
          title="fancy-river"
          sub="Devbox"
          right={
            <Chip tone="info">
              <Spinner /> Running
            </Chip>
          }
        />
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b px-4 py-3',
            ui.line
          )}
        >
          <span className={cn('text-[12px]', ui.xlight)}>Autonomy</span>
          <span
            className={cn(
              'flex shrink-0 gap-0.5 border p-0.5 text-[12px]',
              radius.card,
              ui.line,
              ui.fill
            )}
          >
            {autonomyLevels.map((level) => (
              <span
                key={level}
                className={cn(
                  'px-2.5 py-0.5 whitespace-nowrap',
                  radius.inner,
                  level === 'Auto'
                    ? cn('border font-semibold', ui.card)
                    : cn('border border-transparent', ui.xlight)
                )}
              >
                {level}
              </span>
            ))}
          </span>
        </div>
        <div className="flex flex-col gap-3 px-4 py-3.5">
          {actions.map((action, i) => {
            const shown = phase > i * 2
            const resolved = phase > i * 2 + 1
            return (
              <Reveal
                key={action.command}
                show={shown}
                className="flex items-center gap-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="font-console-mono block truncate text-[11px]">
                    {action.command}
                  </span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {resolved ? action.why : 'Checking policy'}
                  </span>
                </span>
                <Chip
                  tone={resolved ? action.tone : 'neutral'}
                  className="w-[80px] justify-center"
                >
                  {resolved ? action.label : <Spinner />}
                </Chip>
              </Reveal>
            )
          })}
        </div>
        <StatusRow
          icon={<Spinner />}
          status="Working in the background"
          next="PR in 4h"
          pending
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Bring your own agent ────────────────────────────────────────────── */

const harnesses = [
  { name: 'Claude Code', mark: <ClaudeMark size={13} />, auth: 'Subscription' },
  { name: 'Codex', mark: <OpenAIMark size={13} />, auth: 'Subscription' },
  { name: 'OpenCode', auth: 'API key' },
  { name: 'Pi', auth: 'API key' },
  { name: 'Gemini CLI', auth: 'API key' },
]

/** Harness picker: pick the coding agent for this session, on your plan. */
export function HarnessPickerShot({ theme = 'light' }: ShotProps) {
  return (
    <SnippetStage theme={theme}>
      <Card>
        <CardHeader
          icon={
            <Tile>
              <CliIcon size={12} />
            </Tile>
          }
          title="New session"
        />
        <div className="flex flex-col gap-1 px-2 py-2">
          {harnesses.map((harness, i) => (
            <div
              key={harness.name}
              className={cn(
                'flex items-center gap-3 px-2 py-2',
                radius.inner,
                i === 0 && ui.fillTwo
              )}
            >
              <span className="flex w-4 shrink-0 justify-center">
                {harness.mark ?? (
                  <CliIcon
                    size={11}
                    className={ui.xlight}
                  />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate">{harness.name}</span>
              <Chip
                tone={i === 0 ? 'success' : 'neutral'}
                className="w-[92px] justify-center"
              >
                {harness.auth}
              </Chip>
              <span className="flex w-3.5 shrink-0">
                {i === 0 && <Check />}
              </span>
            </div>
          ))}
        </div>
        <StatusRow
          icon={<Check />}
          status="Signed in with your Claude plan"
          next="Start"
        />
      </Card>
    </SnippetStage>
  )
}

/* ── Bring your own cloud ────────────────────────────────────────────── */

const clusters = [
  { distro: 'Amazon EKS', where: 'us-east-1', logo: 'eks', boxes: 6 },
  { distro: 'Google GKE', where: 'europe-west1', logo: 'gke', boxes: 4 },
  { distro: 'Azure AKS', where: 'eastus', logo: 'aks', boxes: 5 },
  { distro: 'k3s', where: 'On-prem edge', logo: 'k3s', boxes: 3 },
]

function DistroLogo({ name, size = 18 }: { name: string; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/images/distros/${name}.svg`}
      alt=""
      width={size}
      height={size}
      className="shrink-0"
    />
  )
}

/** Self-hosted: Plural's control plane and every Devbox cluster, on your network. */
export function SelfHostedShot({ theme = 'dark' }: ShotProps) {
  return (
    <SnippetStage theme={theme}>
      <div
        className={cn(
          'border border-dashed border-(--s-line-strong) p-2.5',
          radius.card
        )}
      >
        <span className={cn('px-1 text-[12px]', ui.xlight)}>Your network</span>
        <Card className="mt-2">
          <div className="flex items-center gap-2.5 px-4 py-3">
            <AgentAvatar size={24} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
                Plural control plane
              </span>
              <span className={cn('block truncate text-[12px]', ui.xlight)}>
                Console, API and Workbenches
              </span>
            </span>
            <Chip>Self-hosted</Chip>
          </div>
        </Card>
        <Connector />
        <Card>
          <CardHeader
            icon={<DistroLogo name="k8s" />}
            title="Your clusters"
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            {clusters.map((cluster) => (
              <div
                key={cluster.distro}
                className="flex items-center gap-3"
              >
                <DistroLogo name={cluster.logo} />
                <span className="shrink-0">{cluster.distro}</span>
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate text-[12px]',
                    ui.xlight
                  )}
                >
                  {cluster.where}
                </span>
                <Chip className="w-[86px] justify-center">
                  {cluster.boxes} Devboxes
                </Chip>
              </div>
            ))}
          </div>
          <StatusRow
            icon={<Check />}
            status="Each Devbox in its own microVM"
          />
        </Card>
      </div>
    </SnippetStage>
  )
}

const toolCalls = [
  {
    name: 'Query metrics',
    icon: <PrometheusLogo size={13} />,
    result: '5xx at ~0.32 req/s, sustained',
  },
  {
    name: 'Search logs',
    icon: <LokiLogo size={13} />,
    result: '“unknown internal error” on 1 in 3 calls',
  },
  {
    name: 'Trace the deploy',
    icon: <KubernetesAltIcon size={13} />,
    result: 'plrl-cd-test:0.1.2 on demo-prod',
  },
]

/**
 * Workbench context: the agent in a Devbox calls its Workbench's tools
 * directly. Results from the Flow 500s investigation in the Workbenches demo.
 */
export function WorkbenchContextShot({ theme = 'dark' }: ShotProps) {
  const { ref, phase } = useLoopPhase(toolCalls.length + 2)
  const found = phase > toolCalls.length
  const opened = phase > toolCalls.length + 1

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <Card>
        <CardHeader
          icon={<AgentAvatar size={24} />}
          title="Workbench tools"
          sub="From demo-workbench"
        />
        <div className="flex flex-col gap-3 px-4 py-3.5">
          {toolCalls.map((tool, i) => {
            const done = phase > i
            return (
              <div
                key={tool.name}
                className="flex items-center gap-3"
              >
                <Tile>{tool.icon}</Tile>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{tool.name}</span>
                  <Reveal show={done}>
                    <span
                      className={cn('block truncate text-[12px]', ui.xlight)}
                    >
                      {tool.result}
                    </span>
                  </Reveal>
                </span>
                <span className="flex w-3.5 shrink-0 justify-center">
                  {done ? <Check /> : phase === i ? <Spinner /> : null}
                </span>
              </div>
            )
          })}
        </div>
        <StatusRow
          icon={
            opened ? <PrOpenIcon size={13} /> : found ? <Check /> : <Spinner />
          }
          status={
            opened
              ? 'PR #232 opened'
              : found
                ? 'Root cause found'
                : 'Investigating'
          }
          strong={found}
          next={opened ? 'Review' : found ? 'Opening PR' : undefined}
          pending={found && !opened}
        />
      </Card>
    </SnippetStage>
  )
}
