import type { Metadata } from 'next'

import { AgentStep } from '@/components/product/WorkbenchMock'
import { CodeWindow } from '@/components/sections/CodeWindow'
import { CtaBand } from '@/components/sections/CtaBand'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { LinkCards } from '@/components/sections/LinkCards'
import { PageHero } from '@/components/sections/PageHero'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

const description =
  'Plural agents take on upgrades, CVE fixes and incident triage. They run in your environment under your policies, and every change arrives as a pull request you approve.'

export const metadata: Metadata = pageMetadata(
  '/solutions/agents-for-infrastructure',
  {
    title: 'Agents for infrastructure | Plural',
    description,
    // Test page: keep it out of search until it's linked from the site.
    noindex: true,
  }
)

const problems = [
  {
    eyebrow: '01 · Access',
    title: 'They need access your security team won’t approve.',
  },
  {
    eyebrow: '02 · Context',
    title:
      'They see only pieces of your infrastructure, so they can’t fix issues end to end.',
  },
  {
    eyebrow: '03 · Control',
    title: 'They make changes no one reviews or can trace.',
  },
]

const benefits = [
  {
    eyebrow: 'Secure',
    icon: 'M6 11h12v10H6z M9 11V8a3 3 0 0 1 6 0v3',
    title: 'Run inside your environment',
    body: 'Agents run in a secure sandbox inside your clusters. They use only your approved models and follow your security and permission policies.',
  },
  {
    eyebrow: 'Grounded',
    icon: 'M12 3l9 5-9 5-9-5z M3 13l9 5 9-5',
    title: 'Work with full context',
    body: 'A live map of your clusters, cloud, Terraform and GitOps state gives agents what they need to understand issues and resolve them.',
  },
  {
    eyebrow: 'Governed',
    icon: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z M9 12l2 2 4-4',
    title: 'Stay in control',
    body: 'Every change an agent proposes becomes an audited pull request you approve before it reaches production.',
  },
]

const steps = [
  {
    eyebrow: 'Step 1',
    title: 'Configure your agent',
    body: 'Use Plural’s built-in agents or build your own in Workbenches with your tools, runbooks, skills and access.',
  },
  {
    eyebrow: 'Step 2',
    title: 'Agent gets to work',
    body: 'Start it yourself or trigger it from an alert, ticket or schedule. It investigates with full context and logs every step.',
  },
  {
    eyebrow: 'Step 3',
    title: 'You approve the PR',
    body: 'Every change arrives as a PR that explains what changed and why. You review and approve.',
  },
]

const resources = [
  {
    label: 'Blog',
    title: 'Introducing Plural Workbenches: Build-Your-Own Agents for DevOps',
    href: URLS.workbenchesAnnouncement,
  },
  {
    label: 'Video',
    title: 'Introducing Workbenches: Configurable AI DevOps Agents',
    href: 'https://www.youtube.com/watch?v=bYt5oNR0wtQ',
  },
  {
    label: 'Blog',
    title: 'We Built a CVE Remediation Agent with Plural Workbenches',
    href: 'https://www.plural.sh/blog/we-built-a-cve-remediation-agent-with-plural-workbenches/',
  },
]

/** Hero visual: one agent run, from ticket to a PR waiting on a human. */
function AgentRunMock() {
  return (
    <CodeWindow
      dots
      title="Plural · cve-remediation · prod fleet"
      status="● in your cluster"
      footer={['Your models', 'Policy enforced', 'Audit log on'].map((item) => (
        <span key={item}>{item}</span>
      ))}
    >
      <div className="flex flex-col gap-3.5 p-5">
        <div className="border-code-line bg-code-panel rounded-xs border px-3 py-2.5">
          <span className="text-syntax-amber">linear</span>{' '}
          <span className="text-code-muted">PLAT-482 ·</span> CVE in openssl
          base image
        </div>
        <div className="flex flex-col gap-1.5">
          <AgentStep agent="infra">
            Map affected images across 38 clusters
          </AgentStep>
          <AgentStep agent="observability">
            Check running workloads and rollout health
          </AgentStep>
          <AgentStep agent="code">Bump base image in 6 Helm charts</AgentStep>
          <AgentStep agent="infra">Validate against fleet policies</AgentStep>
        </div>
        <div className="bg-code-panel rounded-xs px-3.5 py-3 font-sans text-sm leading-normal">
          <strong className="font-medium text-white">PR #1287:</strong> patch
          openssl in 6 services. Explains what changed, why, and which clusters
          it touches.
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-code-muted">Awaiting your approval</span>
          <span className="bg-accent inline-flex min-h-8 items-center rounded-[4px] px-3 text-white">
            Review PR
          </span>
        </div>
      </div>
    </CodeWindow>
  )
}

const upgradeChecks = [
  ['Deprecated APIs', '3 found · fix PR open', 'text-syntax-amber'],
  ['Add-on compatibility', '11 of 12 ready', 'text-syntax-amber'],
  ['Cloud provider insights', 'clear', 'text-syntax-green'],
  ['Control plane 1.32 → 1.33', 'ready to start', 'text-syntax-green'],
] as const

function UpgradeMock() {
  return (
    <CodeWindow
      title="Upgrade Assistant · prod-us-east"
      status="prep complete"
    >
      <ul className="m-0 flex list-none flex-col p-0">
        {upgradeChecks.map(([check, result, color]) => (
          <li
            key={check}
            className="border-code-line flex justify-between gap-4 border-b px-5 py-3 last:border-b-0"
          >
            <span>{check}</span>
            <span className={color}>● {result}</span>
          </li>
        ))}
      </ul>
    </CodeWindow>
  )
}

const sentinelRuns = [
  ['prod-us-east', 'integration tests', '✓ 42 passed', 'text-syntax-green'],
  ['prod-eu', 'integration tests', '✓ 42 passed', 'text-syntax-green'],
  ['prod-ap', 'AI log review', '✕ ingress 5xx spike', 'text-syntax-pink'],
] as const

function SentinelMock() {
  return (
    <CodeWindow
      title="Sentinel · post-upgrade checks"
      status="rules from git"
    >
      <div className="flex flex-col gap-1 p-5">
        {sentinelRuns.map(([cluster, kind, result, color]) => (
          <div
            key={cluster}
            className="flex flex-wrap justify-between gap-x-4"
          >
            <span>
              {cluster} <span className="text-code-muted">· {kind}</span>
            </span>
            <span className={color}>{result}</span>
          </div>
        ))}
        <div className="text-syntax-amber mt-3">
          → rollout to prod-ap paused before users noticed
        </div>
      </div>
    </CodeWindow>
  )
}

const triggers = [
  ['Linear', 'ticket labeled cve', 'cve-sweeper'],
  ['Slack', '@plural triage payments', 'incident-responder'],
  ['PagerDuty', 'KubePodCrashLooping', 'incident-responder'],
  ['Schedule', 'nightly · 02:00', 'drift-check'],
]

function TriggersMock() {
  return (
    <CodeWindow
      title="Workbenches · triggers"
      status="● 4 agents online"
    >
      <div className="flex flex-col gap-1.5 p-5">
        {triggers.map(([source, event, agent]) => (
          <div
            key={source}
            className="flex flex-wrap gap-x-2"
          >
            <span className="text-syntax-teal w-20">{source}</span>
            <span className="text-code-muted">{event}</span>
            <span aria-hidden="true">→</span>
            <span className="text-syntax-violet">{agent}</span>
          </div>
        ))}
      </div>
    </CodeWindow>
  )
}

export default function AgentsForInfrastructurePage() {
  return (
    <>
      <div className="grid items-center lg:grid-cols-[1fr_1fr]">
        <PageHero
          eyebrow="AI for platform engineering"
          title={
            <>
              Governed infrastructure agents that work{' '}
              <Accent>end to end</Accent>
            </>
          }
          description="Your team gets more done as Plural agents take on manual work like upgrades, CVE fixes and incident triage. They work from a live map of your infrastructure, run in your environment under your policies, and handle each job end to end. Every change arrives as a pull request you approve before it ships."
          className="lg:pb-[clamp(56px,8vw,96px)]"
          actions={
            <>
              <ButtonLink
                href={URLS.bookDemo}
                shortcut="B"
              >
                Book a demo
              </ButtonLink>
              <ButtonLink
                href="#how-it-works"
                variant="secondary"
              >
                See how the agents work
              </ButtonLink>
            </>
          }
        />
        <div className="px-gutter pb-12 lg:pt-[clamp(56px,8vw,96px)] lg:pl-0">
          <AgentRunMock />
        </div>
      </div>

      <section className="rule-top px-gutter flex flex-wrap items-center justify-between gap-x-10 gap-y-4 py-8">
        <p className="text-label m-0">Trusted by one of the largest US banks</p>
        <p className="text-ink m-0 text-lg">
          95% less Kubernetes maintenance · ~30x ROI
        </p>
        <ArrowLink href="/customers/large-enterprise-financial-services">
          Read the case study
        </ArrowLink>
      </section>

      <section className="rule-top">
        <SectionHeading
          eyebrow="The problem"
          title="AI agents promise a lot, but few are ready for production."
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={problems}
          minColumn="260px"
          emphasis
        />
      </section>

      <section className="rule-top">
        <SectionHeading
          eyebrow="The Plural approach"
          title={
            <>
              Secure, grounded and <Accent>governed</Accent>
            </>
          }
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={benefits}
          minColumn="260px"
        />
      </section>

      <Section className="flex flex-col gap-[clamp(64px,8vw,112px)]">
        <FeatureRow
          eyebrow="Upgrade Assistant"
          title="Take the manual work out of cluster upgrades"
          media={<UpgradeMock />}
        >
          <p className="m-0">
            Upgrade Assistant pulls deprecated APIs, add-on compatibility and
            cloud provider upgrade insights into one view, so the prep work is
            done before you start. Your team fixes only what it flags and ships
            the upgrade in hours instead of days.
          </p>
          <ArrowLink href="/products/upgrade-management">
            Explore Upgrade autopilot
          </ArrowLink>
        </FeatureRow>

        <FeatureRow
          reverse
          eyebrow="Sentinels"
          title="Catch regressions before they hit production"
          media={<SentinelMock />}
        >
          <p className="m-0">
            Sentinels run integration tests across any set of clusters after an
            upgrade or network change. They also use AI to review logs and
            resource health against rules your team keeps in Git, to catch
            additional failures.
          </p>
          <ArrowLink href="/products/sentinels">Explore Sentinels</ArrowLink>
        </FeatureRow>

        <FeatureRow
          eyebrow="Workbenches"
          title="Build agents around the way your team works"
          media={<TriggersMock />}
        >
          <p className="m-0">
            Configure and customize your own agents to fix CVEs, triage
            incidents and more, built around your team’s workflow. Kick them off
            from the tools you already use, like Linear, Slack and PagerDuty, or
            on a schedule.
          </p>
          <ArrowLink href="/workbenches">Explore Workbenches</ArrowLink>
        </FeatureRow>
      </Section>

      <section
        id="how-it-works"
        className="rule-top scroll-mt-20"
      >
        <SectionHeading
          eyebrow="How it works"
          title="From trigger to approved PR"
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={steps}
          minColumn="260px"
        />
      </section>

      <section className="rule-top">
        <SectionHeading
          title="Go deeper"
          size="lg"
          className="px-gutter pt-section pb-10"
        />
        <LinkCards items={resources} />
      </section>

      <CtaBand
        title={
          <>
            See the agents on <Accent>your</Accent> infrastructure
          </>
        }
      />
    </>
  )
}
