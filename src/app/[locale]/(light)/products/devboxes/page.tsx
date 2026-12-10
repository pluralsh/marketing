import type { Metadata } from 'next'

import {
  DevboxDesktop,
  SteerShot,
} from '@/components/product/shots/DevboxDesktop'
import {
  DevboxAutonomyShot,
  DevboxSessionShot,
  DevboxTerminalShot,
  HarnessPickerShot,
  WorkbenchContextShot,
} from '@/components/product/shots/DevboxesShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { LinkCards } from '@/components/sections/LinkCards'
import { PageHero } from '@/components/sections/PageHero'
import { ProblemList } from '@/components/sections/ProblemList'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { ButtonLink } from '@/components/ui/Button'
import {
  devboxFaq,
  devboxProblems,
  devboxResources,
} from '@/content/products/devboxes'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/products/devboxes', {
  title: 'Devboxes: Cloud Coding Environments for AI Agents | Plural',
  description:
    'Run coding agents like Claude Code, Codex, and OpenCode in sandboxed dev environments in your own cloud, with your infrastructure context built in. Get a demo.',
})

export default function DevboxesPage() {
  return (
    <>
      <div className="grid grid-cols-1 items-center xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <PageHero
          eyebrow="New in Plural · Devboxes"
          size="xl"
          title={
            <>
              Cloud coding environments for agents that{' '}
              <Accent>know your infra</Accent>
            </>
          }
          description="Devboxes give your coding agents a workspace with your infra context built in. Work with them interactively, guiding their work as it happens, or let them run autonomously. Every Devbox runs sandboxed in your own clusters, under the governance and controls you already have in Plural."
          className="xl:pb-[clamp(56px,8vw,96px)]"
          actions={
            <>
              <ButtonLink
                href={URLS.bookDemo}
                shortcut="B"
              >
                Get a live demo
              </ButtonLink>
              <ButtonLink
                href={URLS.app}
                variant="secondary"
              >
                Try it yourself
              </ButtonLink>
            </>
          }
        />
        <div className="px-gutter pb-12 xl:pt-[clamp(56px,8vw,96px)] xl:pr-0 xl:pl-0">
          <DevboxDesktop
            theme="light"
            className="xl:rounded-r-none xl:border-r-0"
          />
        </div>
      </div>

      <Section className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
        <SectionHeading
          eyebrow="The problem"
          title="Today’s cloud coding environments aren’t designed for platform work."
        />
        <ProblemList items={devboxProblems} />
      </Section>

      <Section className="flex flex-col gap-[clamp(48px,6vw,80px)]">
        <SectionHeading
          eyebrow="The Plural approach"
          title={
            <>
              Devboxes give platform teams control over how agents work, where
              they run, and how much they do <Accent>on their own</Accent>
            </>
          }
        />
        <FeatureRow
          title="Get the work done exactly your way"
          media={<SteerShot theme="light" />}
        >
          <p className="m-0">
            Guide the agent in real time as it builds, tests, and investigates.
            Give it new instructions mid-task, watch its progress, or take over
            the terminal whenever you need.
          </p>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Hand off long-running work with confidence"
          media={<DevboxSessionShot theme="light" />}
        >
          <p className="m-0">
            Kick off work that runs for hours, close your laptop, and come back
            to a pull request ready for review. Sandboxed environments keep
            autonomous runs contained, while you stay in control.
          </p>
        </FeatureRow>
        <FeatureRow
          title="Use the agents you prefer, wherever your infra runs"
          media={<HarnessPickerShot theme="light" />}
        >
          <p className="m-0">
            Keep using the agents your team already relies on, like Claude Code,
            Codex, OpenCode, and more. Run Devboxes on your own clusters across
            any cloud, data center, or edge, or self-host the entire stack.
          </p>
        </FeatureRow>
      </Section>

      <Section className="flex flex-col gap-[clamp(48px,6vw,80px)]">
        <SectionHeading
          eyebrow="Features"
          title="Everything an agent needs to ship"
        />
        <FeatureRow
          reverse
          title="Give every agent a complete workstation"
          media={<DevboxTerminalShot theme="dark" />}
        >
          <p className="m-0">
            Docker is ready from first boot, alongside a multi-repo workspace,
            terminal, and built-in browser. Agents build images, run Compose
            stacks, and test changes before sending you a PR.
          </p>
        </FeatureRow>
        <FeatureRow
          title="Connect agents to your infrastructure"
          media={<WorkbenchContextShot theme="dark" />}
        >
          <p className="m-0">
            Each Devbox inherits its Workbench’s observability, infrastructure,
            and GitOps tools, so agents can query metrics, search logs, and
            trace deployments back to the PRs behind them.
          </p>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Let agents work independently, within your guardrails"
          media={<DevboxAutonomyShot theme="dark" />}
        >
          <p className="m-0">
            Sessions run in isolated microVMs, with outbound access limited to
            the hosts you allow. Workbench policies apply to every call an agent
            makes, and you decide what they do alone and what needs your
            approval.
          </p>
        </FeatureRow>
      </Section>

      <section className="rule-top">
        <SectionHeading
          title="Go deeper"
          size="lg"
          className="px-gutter pt-section pb-10"
        />
        <LinkCards items={devboxResources} />
      </section>

      <Faq items={devboxFaq} />

      <CtaBand
        title={
          <>
            Give your agents a <Accent>real place to work</Accent>
          </>
        }
        description="See Devboxes run coding agents in your own cloud in a 30-minute demo."
      />
    </>
  )
}
