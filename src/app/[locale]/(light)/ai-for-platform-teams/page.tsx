import type { Metadata } from 'next'

import {
  ApprovePanel,
  ConfigurePanel,
  InvestigatePanel,
} from '@/components/product/AgentFlowPanels'
import {
  ContextShot,
  GovernedShot,
  SandboxShot,
} from '@/components/product/BenefitShots'
import {
  PrApprovalSnippet,
  SentinelSweepSnippet,
  TriggerSnippet,
  UpgradePrepSnippet,
} from '@/components/product/ConsoleSnippets'
import { DevboxSessionShot } from '@/components/product/shots/DevboxesShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { LinkCards } from '@/components/sections/LinkCards'
import { PageHero } from '@/components/sections/PageHero'
import { PlatformStack } from '@/components/sections/PlatformStack'
import { ProblemList } from '@/components/sections/ProblemList'
import { ResultsInfographic } from '@/components/sections/ResultsInfographic'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import {
  StepTimeline,
  type TimelineStep,
} from '@/components/sections/StepTimeline'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

const description =
  'Hand off K8s upgrades, CVE fixes and incident triage to governed AI agents that run in your environment and ship only what you approve. Book a demo today.'

export const metadata: Metadata = pageMetadata('/ai-for-platform-teams', {
  title: 'AI Agents for Infrastructure: Governed, End to End | Plural',
  description,
})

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

const benefitVisuals = [SandboxShot, ContextShot, GovernedShot]

const steps: TimelineStep[] = [
  {
    title: 'Configure your agent',
    body: 'Use Plural’s built-in agents or build your own in Workbenches with your tools, runbooks, skills and access.',
    panel: <ConfigurePanel />,
  },
  {
    title: 'Agent gets to work',
    body: 'Start it yourself or trigger it from an alert, ticket or schedule. It investigates with full context and logs every step.',
    panel: <InvestigatePanel />,
  },
  {
    title: 'You approve the PR',
    body: 'Every change arrives as a PR that explains what changed and why. You review and approve.',
    panel: <ApprovePanel />,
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
  {
    label: 'Blog',
    title: 'Running Kubernetes at the Edge with Plural: A Practical Guide',
    href: 'https://www.plural.sh/blog/running-kubernetes-at-the-edge-with-plural-a-practical-guide-2/',
  },
  {
    label: 'Blog',
    title: 'Product Update | April Edition',
    href: 'https://www.plural.sh/blog/product-updates-2/',
  },
  {
    label: 'Blog',
    title: "Introducing Flows: Your Team's Microservice Command Center",
    href: 'https://www.plural.sh/blog/introducing-flows-your-teams-microservice-command-center/',
  },
]

export default function AiForPlatformTeamsPage() {
  return (
    <>
      <div className="grid grid-cols-1 items-center lg:grid-cols-2">
        <PageHero
          eyebrow="AI for platform engineering"
          title={
            <>
              Governed infrastructure agents that work{' '}
              <Accent>end to end</Accent>
            </>
          }
          description="Plural agents handle upgrades, CVE fixes, and incident triage so your team gets more done. Working from a live map of your infra inside your environment, they follow your security policies and open a PR for your team to review before anything ships."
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
          <PrApprovalSnippet />
        </div>
      </div>

      <Section>
        <ResultsInfographic />
      </Section>

      <Section className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <SectionHeading
          eyebrow="The problem"
          title="AI agents promise a lot, but few are ready for production."
        />
        <ProblemList />
      </Section>

      <section className="rule-top">
        <SectionHeading
          eyebrow="The Plural approach"
          title={
            <>
              Agents run in your environment, see your whole infrastructure, and
              ship <Accent>only what you approve</Accent>
            </>
          }
          className="px-gutter pt-section pb-10"
        />
        <div className="px-gutter grid gap-6 pb-[clamp(48px,6vw,80px)] md:grid-cols-3">
          {benefits.map((benefit, i) => {
            const Visual = benefitVisuals[i]
            return (
              <article
                key={benefit.title}
                className="border-line bg-surface flex flex-col overflow-hidden rounded-sm border"
              >
                <Visual />
                <div className="flex flex-col gap-2.5 p-6">
                  <span className="text-accent-ink flex items-center gap-2">
                    <Icon
                      path={benefit.icon}
                      size={18}
                    />
                    <span className="text-label">{benefit.eyebrow}</span>
                  </span>
                  <h3 className="m-0 text-[19px] font-medium">
                    {benefit.title}
                  </h3>
                  <p className="text-body m-0 text-[15px]">{benefit.body}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <Section className="flex flex-col gap-[clamp(64px,8vw,112px)]">
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              Plural puts agents to work across your infra{' '}
              <Accent>under your control</Accent> to clear your backlog and
              handle maintenance
            </>
          }
        />
        <FeatureRow
          eyebrow="Workbenches"
          title="Build agents around the way your team works"
          media={<TriggerSnippet />}
        >
          <p className="m-0">
            Configure and customize your own agents to fix CVEs, triage
            incidents and more, built around your team’s workflow. Kick them off
            from the tools you already use, like Linear, Slack and PagerDuty, or
            on a schedule.
          </p>
          <ArrowLink href="/workbenches">Explore Workbenches</ArrowLink>
        </FeatureRow>

        <FeatureRow
          reverse
          eyebrow="Devboxes"
          title="Give agents a coding environment that knows your infra"
          media={<DevboxSessionShot theme="dark" />}
        >
          <p className="m-0">
            Spin up a Devbox to work alongside coding agents like Claude Code
            and Codex, sandboxed inside your own clusters. Work side by side or
            hand off a long job and pick it up later, governed by the autonomy
            levels and rules you set.
          </p>
          <ArrowLink href="/products/devboxes">Explore Devboxes</ArrowLink>
        </FeatureRow>

        <FeatureRow
          eyebrow="Upgrade Assistant"
          title="Take the manual work out of cluster upgrades"
          media={<UpgradePrepSnippet />}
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
          media={<SentinelSweepSnippet />}
        >
          <p className="m-0">
            Sentinels run integration tests across any set of clusters after an
            upgrade or network change. They also use AI to review logs and
            resource health against rules your team keeps in Git, to catch
            additional failures.
          </p>
          <ArrowLink href="/products/sentinels">Explore Sentinels</ArrowLink>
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
        <StepTimeline steps={steps} />
      </section>

      <Section>
        <PlatformStack />
      </Section>

      <section className="rule-top">
        <SectionHeading
          title="Go deeper"
          size="lg"
          className="px-gutter pt-section pb-10"
        />
        <LinkCards
          items={resources}
          minColumn="300px"
        />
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
