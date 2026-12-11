'use client'

import { motion } from 'motion/react'

import {
  integrationTests,
  logLines,
  ruleFile,
  sentinelChecks,
  sentinelYaml,
} from '@/content/products/sentinels'
import { cn } from '@/utils/cn'

import { Reveal } from '../AgentFlowPanels'
import { GitHubLogo } from '../integrationLogos'
import {
  AgentAvatar,
  Card,
  Check,
  Chip,
  Connector,
  radius,
  type ShotTheme,
  SnippetStage,
  Spinner,
  ui,
} from '../shotKit'
import { useLoopPhase } from '../useLoopPhase'

/*
 * Product shots for the Sentinels page. Built on the shot kit; see
 * docs/product-shots.md. Data comes from the page content
 * (src/content/products/sentinels.ts): the k8s-upgrade sentinel, its
 * logrule.md rule file and run #57.
 */

const statusColumn = 'w-[84px] justify-center'

/** Card header: an icon tile, a title with an optional second line, a chip. */
function CardHeader({
  icon,
  title,
  sub,
  chip,
}: {
  icon?: React.ReactNode
  title: React.ReactNode
  sub?: React.ReactNode
  chip?: React.ReactNode
}) {
  return (
    <div
      className={cn('flex items-center gap-2.5 border-b px-4 py-3', ui.line)}
    >
      {icon && (
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center',
            radius.inner,
            ui.fillTwo
          )}
        >
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        {sub && (
          <span className={cn('block truncate text-[12px]', ui.xlight)}>
            {sub}
          </span>
        )}
      </span>
      {chip}
    </div>
  )
}

/**
 * Card footer: current status on the left, the next step on the right
 * (muted with a spinner while it runs, action-colored with an arrow once
 * it's ready).
 */
function Footer({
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

/** Framed code well for the few snippets that really are code. */
function CodeWell({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'font-console-mono overflow-x-auto border bg-(--s-well) px-3 py-2.5 text-[11px] leading-[1.7] whitespace-pre',
        radius.inner,
        ui.line,
        className
      )}
    >
      {children}
    </div>
  )
}

function DangerMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-3.5 shrink-0 items-center justify-center text-[11px] font-bold text-(--s-danger)"
    >
      ✕
    </span>
  )
}

/**
 * Hero: run #57 of the k8s-upgrade sentinel. Each check resolves, one fails,
 * and Plural explains the likely cause and blocks the promotion.
 */
export function SentinelRunShot({ theme = 'dark' }: { theme?: ShotTheme }) {
  const { ref, phase } = useLoopPhase(sentinelChecks.length + 1, {
    stepMs: 750,
    holdMs: 3400,
  })
  const finished = phase >= sentinelChecks.length
  const analyzed = phase > sentinelChecks.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <div className="flex flex-col">
          <Card>
            <CardHeader
              title="k8s-upgrade"
              sub="Run #57 on 48 dev clusters"
              chip={
                finished ? (
                  <Chip
                    tone="danger"
                    className={statusColumn}
                  >
                    Failed
                  </Chip>
                ) : (
                  <Chip
                    tone="info"
                    className={statusColumn}
                  >
                    <Spinner /> Running
                  </Chip>
                )
              }
            />
            <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
              {sentinelChecks.map((check, i) => {
                const done = phase > i
                const failed = done && check.result === 'fail'
                return (
                  <li
                    key={check.name}
                    className="flex items-center gap-3"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{check.name}</span>
                      <span
                        className={cn('block truncate text-[12px]', ui.xlight)}
                      >
                        {done ? check.detail : 'Running'}
                      </span>
                    </span>
                    {!done ? (
                      <Chip className={statusColumn}>
                        <Spinner /> Running
                      </Chip>
                    ) : failed ? (
                      <Chip
                        tone="danger"
                        className={statusColumn}
                      >
                        Failed
                      </Chip>
                    ) : (
                      <Chip
                        tone="success"
                        className={statusColumn}
                      >
                        Passed
                      </Chip>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>
          <Reveal show={analyzed}>
            <Connector />
            <Card>
              <CardHeader
                icon={<AgentAvatar size={18} />}
                title="PVCs bind and mount failed"
                sub="On dev-euw1"
              />
              <p className={cn('m-0 px-4 py-3 leading-snug', ui.light)}>
                <span className="font-semibold text-(--s-text)">
                  Likely cause:
                </span>{' '}
                the EBS CSI driver add-on is incompatible with 1.31, so volumes
                never attach. Upgrade aws-ebs-csi-driver to v1.35 and re-run.
              </p>
              <Footer
                icon={<DangerMark />}
                status="Promotion to staging blocked"
                strong
                next="Re-run"
              />
            </Card>
          </Reveal>
        </div>
      </SnippetStage>
    </div>
  )
}

/**
 * AI resource validation: a natural-language rule file from Git, and a
 * resource graded against it.
 */
export function RuleFileShot({ theme = 'light' }: { theme?: ShotTheme }) {
  // 0 grading, 1 passed
  const { ref, phase } = useLoopPhase(1, { stepMs: 1800 })
  const graded = phase >= 1

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            icon={<GitHubLogo size={13} />}
            title="rules/logrule.md"
            sub="Versioned in Git"
            chip={<Chip>main</Chip>}
          />
          <div className="px-4 py-3.5">
            <CodeWell className="whitespace-pre-wrap">
              {ruleFile.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    'min-h-[1lh]',
                    line.startsWith('#') ? ui.xlight : ui.light
                  )}
                >
                  {line}
                </div>
              ))}
            </CodeWell>
          </div>
          <Footer
            icon={graded ? <Check /> : <Spinner />}
            status={
              graded
                ? 'cert-manager passed'
                : 'Grading cert-manager against rules'
            }
            strong={graded}
            next={graded ? 'View analysis' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/**
 * Intelligent log tailing: errors stream in over the window, and each is
 * judged by the same rule file.
 */
export function LogTailShot({ theme = 'light' }: { theme?: ShotTheme }) {
  const { ref, phase } = useLoopPhase(logLines.length, {
    stepMs: 900,
    holdMs: 3000,
  })
  const ignored = logLines.filter(
    (line, i) => phase > i && line.verdict === 'ignored'
  ).length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            title="Tailing errors"
            sub="5 minute window after the change"
            chip={
              <Chip tone="info">
                <span className="size-1.5 animate-pulse rounded-full bg-current" />
                Live
              </Chip>
            }
          />
          <ul className="m-0 flex list-none flex-col gap-3 px-4 py-3.5">
            {logLines.map((line, i) => (
              <motion.li
                key={line.text}
                initial={false}
                animate={{ opacity: phase > i ? 1 : 0, y: phase > i ? 0 : 6 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="flex items-center gap-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="font-console-mono block truncate text-[12px]">
                    {line.text}
                  </span>
                  <span className={cn('block truncate text-[12px]', ui.xlight)}>
                    {line.ns}
                  </span>
                </span>
                <Chip
                  tone={line.verdict === 'ignored' ? 'neutral' : 'warning'}
                  className={statusColumn}
                >
                  {line.verdict === 'ignored' ? 'Ignored' : 'Watching'}
                </Chip>
              </motion.li>
            ))}
          </ul>
          <Footer
            icon={<Check />}
            status={`${ignored} ignored by logrule.md`}
            next="Watching external-dns"
            pending
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/**
 * Deep integration testing: the default suite exercises the cluster, one
 * test at a time, and exports JUnit.
 */
export function IntegrationSuiteShot({
  theme = 'light',
}: {
  theme?: ShotTheme
}) {
  const { ref, phase } = useLoopPhase(integrationTests.length, {
    stepMs: 650,
  })
  const done = phase >= integrationTests.length

  return (
    <div aria-hidden="true">
      <SnippetStage
        stageRef={ref}
        theme={theme}
      >
        <Card>
          <CardHeader
            title="Integration suite"
            sub="Default tests plus your own"
            chip={<Chip>JUnit</Chip>}
          />
          <ul className="m-0 flex list-none flex-col gap-2.5 px-4 py-3.5">
            {integrationTests.map((test, i) => (
              <li
                key={test.name}
                className="flex items-center gap-2.5"
              >
                <span className="flex size-3.5 shrink-0 items-center justify-center">
                  {phase > i ? <Check /> : phase === i ? <Spinner /> : null}
                </span>
                <span
                  className={cn(
                    'min-w-0 flex-1 truncate',
                    phase < i && ui.xlight
                  )}
                >
                  {test.name}
                </span>
              </li>
            ))}
          </ul>
          <Footer
            icon={done ? <Check /> : <Spinner />}
            status={
              done
                ? `${integrationTests.length} of ${integrationTests.length} passed`
                : 'Running suite'
            }
            strong={done}
            next={done ? 'Export JUnit' : undefined}
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/** One YAML line: key in the action color, list dashes muted. */
function YamlLine({ line }: { line: string }) {
  const match = /^(\s*)(- )?([\w.-]+:)?(.*)$/.exec(line)
  if (!match) return <div>{line}</div>
  const [, indent, dash, key, rest] = match
  return (
    <div className="min-h-[1lh]">
      {indent}
      {dash && <span className={ui.xlight}>{dash}</span>}
      {key && <span className="text-(--s-action)">{key}</span>}
      <span className={ui.light}>{rest}</span>
    </div>
  )
}

/** GitOps: the sentinel is a custom resource in Git. */
export function SentinelYamlShot({ theme = 'dark' }: { theme?: ShotTheme }) {
  return (
    <div aria-hidden="true">
      <SnippetStage theme={theme}>
        <Card>
          <CardHeader
            icon={<GitHubLogo size={13} />}
            title="k8s-upgrade.yaml"
            sub="bootstrap/sentinels"
            chip={<Chip>main</Chip>}
          />
          <div className="px-4 py-3.5">
            <CodeWell>
              {sentinelYaml.split('\n').map((line, i) => (
                <YamlLine
                  key={i}
                  line={line}
                />
              ))}
            </CodeWell>
          </div>
          <Footer
            icon={<Check />}
            status="Synced from infra@main"
            strong
            next="Run sentinel"
          />
        </Card>
      </SnippetStage>
    </div>
  )
}

/** Compliance: structured JUnit results for a past run, from the API. */
export function JunitResultsShot({ theme = 'light' }: { theme?: ShotTheme }) {
  return (
    <div aria-hidden="true">
      <SnippetStage theme={theme}>
        <Card>
          <CardHeader
            title="Run #57 results"
            sub={
              <span className="font-console-mono text-[11px]">
                GET /v1/sentinels/k8s-upgrade/runs/57
              </span>
            }
            chip={<Chip tone="success">200</Chip>}
          />
          <div className="px-4 py-3.5">
            <CodeWell>
              <div className={ui.xlight}>
                {'<testsuites name="k8s-upgrade">'}
              </div>
              <div className={ui.light}>
                {'  <testsuite name="integration-tests"'}
              </div>
              <div className={ui.light}>
                {'    tests="240" '}
                <span className="text-(--s-danger)">{'failures="1"'}</span>
                {'>'}
              </div>
              <div className={ui.xlight}>{'  ...'}</div>
              <div className={ui.xlight}>{'</testsuites>'}</div>
            </CodeWell>
          </div>
          <Footer
            icon={<Check />}
            status="Stored and retrievable"
            strong
            next="Forward to compliance"
          />
        </Card>
      </SnippetStage>
    </div>
  )
}
