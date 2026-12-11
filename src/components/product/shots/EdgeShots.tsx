'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { CpuIcon, KubernetesAltIcon, StackIcon } from '../consoleIcons'
import {
  actionButton,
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
 * Shots for the edge computing solution page: provision from one ISO,
 * approve a self-registered device, catch up on updates after going offline.
 * Built on the shot kit (docs/product-shots.md). Device names, IPs and the
 * connectivity history are illustrative, carried over from the old page.
 */

type ShotProps = { theme?: ShotTheme }

function IconTile({ children }: React.PropsWithChildren) {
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
  mono,
  aside,
}: {
  icon: React.ReactNode
  title: string
  mono?: boolean
  aside?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
      <IconTile>{icon}</IconTile>
      <span
        className={cn(
          'min-w-0 flex-1 truncate font-semibold',
          mono && 'font-console-mono text-[12px]'
        )}
      >
        {title}
      </span>
      {aside}
    </div>
  )
}

/**
 * Footer: where things are on the left, the next step on the right (muted
 * with a spinner while it runs, action-colored with an arrow once ready).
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

const isoContents = ['Kubernetes', 'Plural agent', 'Vendored images']
const bootSteps = ['Booting device', 'Installing Kubernetes', 'Starting agent']

/**
 * Provision: one ISO holds everything, a device boots from it and sends its
 * registration with no command line.
 */
export function EdgeProvisionShot({ theme }: ShotProps = {}) {
  // 0 flashed, 1..3 boot steps finish, 4 registration sent
  const { ref, phase } = useLoopPhase(bootSteps.length + 1)
  const registered = phase > bootSteps.length

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div
        aria-hidden="true"
        className="flex flex-col"
      >
        <Card>
          <CardHeader
            icon={<StackIcon size={13} />}
            title="plural-edge.iso"
            mono
            aside={<Chip>USB or SD card</Chip>}
          />
          <div className="flex flex-wrap gap-1.5 px-4 py-3.5">
            {isoContents.map((item) => (
              <Chip key={item}>
                <Check className="size-3" />
                {item}
              </Chip>
            ))}
          </div>
        </Card>
        <Connector />
        <Card>
          <CardHeader
            icon={<CpuIcon size={13} />}
            title="Edge device"
            aside={
              <Chip
                tone={registered ? 'success' : 'info'}
                className="w-[84px] justify-center"
              >
                {registered ? 'Ready' : 'Booting'}
              </Chip>
            }
          />
          <div className="flex flex-col gap-2 px-4 py-3.5">
            {bootSteps.map((step, i) => (
              <div
                key={step}
                className="flex items-center gap-2.5"
              >
                {phase > i ? <Check /> : <Spinner />}
                <span className={cn('truncate', phase > i ? '' : ui.xlight)}>
                  {step}
                </span>
              </div>
            ))}
          </div>
          <StatusRow
            icon={registered ? <Check /> : <Spinner />}
            status={registered ? 'Registration sent' : 'Setting up'}
            strong={registered}
            next={registered ? 'Approve' : undefined}
          />
        </Card>
      </div>
    </SnippetStage>
  )
}

/**
 * Registration: a device shows up on its own; the admin names it, tags it
 * and approves it.
 */
export function EdgeRegistrationShot({ theme }: ShotProps = {}) {
  // 0 pending, 1 named, 2 tagged, 3 approved, 4 joined the fleet
  const { ref, phase } = useLoopPhase(4)
  const approved = phase >= 3

  const fields: [string, string, number][] = [
    ['Name', 'field-07', 1],
    ['Tags', 'site=north', 2],
  ]

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div aria-hidden="true">
        <Card>
          <CardHeader
            icon={<KubernetesAltIcon size={13} />}
            title="New cluster"
            aside={
              <Chip
                tone={approved ? 'success' : 'warning'}
                className="w-[84px] justify-center"
              >
                {approved ? 'Approved' : 'Pending'}
              </Chip>
            }
          />
          <div className="flex flex-col gap-2.5 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <span className={cn('w-14 shrink-0 text-[12px]', ui.xlight)}>
                Device
              </span>
              <span className="shrink-0">raspberry-pi</span>
              <span
                className={cn(
                  'font-console-mono truncate text-[11px]',
                  ui.xlight
                )}
              >
                10.0.4.17
              </span>
            </div>
            {fields.map(([key, value, at]) => (
              <div
                key={key}
                className="flex min-h-5 items-center gap-3"
              >
                <span className={cn('w-14 shrink-0 text-[12px]', ui.xlight)}>
                  {key}
                </span>
                <Reveal show={phase >= at}>
                  <Chip>{value}</Chip>
                </Reveal>
              </div>
            ))}
          </div>
          <div
            className={cn(
              'flex items-center justify-between gap-3 border-t px-4 py-3',
              ui.line
            )}
          >
            <span className="flex min-w-0 items-center gap-2 text-[12px]">
              {phase >= 4 ? <Check /> : approved ? <Spinner /> : null}
              <span
                className={cn(
                  'truncate',
                  phase >= 4 ? 'font-semibold' : ui.xlight
                )}
              >
                {phase >= 4
                  ? 'field-07 joined the fleet'
                  : approved
                    ? 'Syncing services'
                    : 'Registered 12 min after boot'}
              </span>
            </span>
            <motion.span
              initial={false}
              animate={{ scale: phase === 3 ? [1, 0.94, 1] : 1 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'inline-flex min-h-8 shrink-0 items-center gap-1.5 px-3 text-[12px] font-semibold whitespace-nowrap transition-colors',
                radius.inner,
                approved ? doneButton : actionButton
              )}
            >
              {approved && <Check />}
              {approved ? 'Approved' : 'Approve'}
            </motion.span>
          </div>
        </Card>
      </div>
    </SnippetStage>
  )
}

// Connectivity over 72h as [online?, share of the window]. The last stretch
// is the device coming back into coverage.
const connectivity: [boolean, number][] = [
  [true, 22],
  [false, 30],
  [true, 14],
  [false, 12],
  [true, 22],
]

const queued: { name: string; value: string; at: number }[] = [
  { name: 'Kubernetes', value: '1.32', at: 2 },
  { name: 'App updates', value: '2', at: 3 },
]

/**
 * Over-the-air updates: a vehicle is offline with updates queued; when it
 * comes back into coverage it syncs and applies all of them.
 */
export function EdgeConnectivityShot({ theme }: ShotProps = {}) {
  // 0 offline, 1 back online, 2 Kubernetes applied, 3 apps applied
  const { ref, phase } = useLoopPhase(3)
  const online = phase >= 1
  const done = phase >= 3

  return (
    <SnippetStage
      stageRef={ref}
      theme={theme}
    >
      <div aria-hidden="true">
        <Card>
          <CardHeader
            icon={<CpuIcon size={13} />}
            title="vehicle-12"
            aside={
              <Chip
                tone={online ? 'success' : 'neutral'}
                className="w-[84px] justify-center"
              >
                {online ? 'Online' : 'Offline'}
              </Chip>
            }
          />
          <div className="flex flex-col gap-3.5 px-4 py-3.5">
            <div className="flex flex-col gap-1.5">
              <div
                className={cn(
                  'flex h-5 gap-0.5 overflow-hidden border p-0.5',
                  radius.inner,
                  ui.line,
                  'bg-(--s-well)'
                )}
              >
                {connectivity.map(([up, share], i) => {
                  const last = i === connectivity.length - 1
                  const lit = up && (!last || online)
                  return (
                    <span
                      key={i}
                      style={{ flexGrow: share }}
                      className={cn(
                        'rounded-[3px] transition-colors duration-500',
                        lit ? 'bg-(--s-success-line)' : 'bg-(--s-line-strong)'
                      )}
                    />
                  )
                })}
              </div>
              <div
                className={cn(
                  'flex justify-between text-[11px] whitespace-nowrap',
                  ui.xlight
                )}
              >
                <span>72h ago</span>
                <span>Now</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {queued.map((update) => {
                const applied = phase >= update.at
                const applying = online && !applied
                return (
                  <div
                    key={update.name}
                    className="flex items-center gap-3"
                  >
                    <span className="min-w-0 flex-1 truncate">
                      {update.name}
                    </span>
                    <span
                      className={cn(
                        'font-console-mono shrink-0 text-[11px]',
                        ui.xlight
                      )}
                    >
                      {update.value}
                    </span>
                    <Chip
                      tone={applied ? 'success' : applying ? 'info' : 'neutral'}
                      className="w-[84px] justify-center"
                    >
                      {applying && <Spinner />}
                      {applied ? 'Applied' : applying ? 'Applying' : 'Queued'}
                    </Chip>
                  </div>
                )
              })}
            </div>
          </div>
          <StatusRow
            icon={done ? <Check /> : <Spinner />}
            status={
              done
                ? 'All 3 updates applied'
                : online
                  ? 'Back online, syncing'
                  : '3 updates queued'
            }
            strong={done}
            next={online ? undefined : 'Waiting for signal'}
            pending
          />
        </Card>
      </div>
    </SnippetStage>
  )
}
