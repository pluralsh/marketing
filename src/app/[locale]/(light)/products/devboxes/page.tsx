import type { Metadata } from 'next'

import {
  DevboxAutonomyShot,
  DevboxBrowserShot,
  DevboxSessionShot,
  DevboxTerminalShot,
  HarnessPickerShot,
  SelfHostedShot,
  WorkbenchContextShot,
} from '@/components/product/shots/DevboxesShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { PageHero } from '@/components/sections/PageHero'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import {
  autonomyPoints,
  devboxAnchors,
  devboxFaq,
  environmentCells,
} from '@/content/products/devboxes'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/products/devboxes', {
  title: 'Devboxes | Plural',
  description:
    'Run coding agents in your own cloud. Sandboxed dev environments for Claude Code, Codex, OpenCode, and Pi that work in the background, on your subscription, with your infrastructure context built in.',
})

export default function DevboxesPage() {
  return (
    <>
      <PageHero
        eyebrow="Devboxes"
        title={
          <>
            Run coding agents in <Accent>your own cloud</Accent>
          </>
        }
        description="Give every coding agent a full development environment in a sandboxed VM. Hand off work that takes hours, use the harness and subscription you already pay for, and keep it all on infrastructure you control."
        actions={
          <>
            <ButtonLink
              href={URLS.bookDemo}
              shortcut="B"
            >
              Book a demo
            </ButtonLink>
            <ButtonLink
              href="/workbenches"
              variant="secondary"
              shortcut="W"
            >
              Explore Workbenches
            </ButtonLink>
          </>
        }
      />
      <div className="relative px-[clamp(12px,2vw,24px)] pb-16">
        <div
          aria-hidden="true"
          className="bg-accent/15 absolute inset-x-[15%] top-10 bottom-10 -z-10 blur-3xl"
        />
        <div className="mx-auto max-w-[1200px]">
          <DevboxSessionShot theme="dark" />
        </div>
      </div>

      <section className="rule-top">
        <FeatureCells
          items={devboxAnchors}
          minColumn="240px"
          emphasis
        />
      </section>

      <Section
        id="environment"
        className="flex flex-col gap-8"
      >
        <SectionHeading
          eyebrow="Full dev environment"
          title="A complete workstation for every agent"
          description="Each Devbox is a working VM with Docker ready from the first boot. Agents build, run, and test their changes the way your engineers do, before a pull request ever reaches you."
        />
        <div className="grid gap-3 md:grid-cols-2">
          <DevboxTerminalShot theme="light" />
          <DevboxBrowserShot theme="light" />
        </div>
        <FeatureCells
          items={environmentCells}
          minColumn="240px"
        />
      </Section>

      <Section
        id="autonomy"
        className="flex flex-col gap-[clamp(40px,5vw,64px)]"
      >
        <SectionHeading
          eyebrow="Work for hours without issue"
          title="Safe autonomy"
          description="Hand off a four-hour fuzz run, close your laptop, and come back to a pull request. You decide how often an agent stops to ask, from every action to never, and the sandbox keeps the work contained either way."
        />
        <FeatureRow media={<DevboxAutonomyShot theme="dark" />}>
          {autonomyPoints.map((point) => (
            <div
              key={point.title}
              className="flex gap-3.5"
            >
              <span className="border-line-strong bg-surface text-accent-ink flex size-9 shrink-0 items-center justify-center rounded-xs border">
                <Icon
                  path={point.icon}
                  size={18}
                />
              </span>
              <p className="m-0">
                <strong className="text-ink font-medium">{point.title}</strong>{' '}
                {point.body}
              </p>
            </div>
          ))}
        </FeatureRow>
      </Section>

      <Section
        id="agents"
        className="flex flex-col gap-[clamp(40px,5vw,64px)]"
      >
        <SectionHeading
          eyebrow="Bring your own agent"
          title="Your harness, your subscription"
          description="Plural doesn’t lock you into its own agent or resell you tokens."
        />
        <FeatureRow
          reverse
          title="Pick a harness for each session"
          media={<HarnessPickerShot theme="light" />}
        >
          <p className="m-0">
            Run Claude Code, Codex, OpenCode, Pi, or Gemini CLI, and switch when
            a better one comes along.
          </p>
          <p className="m-0">
            Sign in with your Claude or ChatGPT subscription, or use your own
            API keys. The credits you already pay for go wherever you want them.
          </p>
        </FeatureRow>
      </Section>

      <Section
        id="cloud"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Bring your own cloud"
          title="Your infrastructure, end to end"
          description="Devboxes run on clusters you own, and they already understand everything running on them."
        />
        <FeatureRow
          title="Open source and fully self-hostable"
          media={<SelfHostedShot theme="dark" />}
        >
          <p className="m-0">
            Devboxes run on Kubernetes and the CNCF project Agent Substrate, so
            they work in any cloud, in your data center, or on edge hardware.
          </p>
          <p className="m-0">
            Like the rest of Plural, the whole stack can be self-hosted on your
            own network, from the control plane to every cluster running
            Devboxes.
          </p>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Infrastructure context, built in"
          media={<WorkbenchContextShot theme="dark" />}
        >
          <p className="m-0">
            Each Devbox inherits the observability, infrastructure, and GitOps
            tools of its Workbench. From the first prompt, agents can query
            metrics, search logs, and trace a deploy back to the pull request
            that caused it.
          </p>
          <p className="text-muted m-0">
            There’s no MCP gateway to build, secure, or maintain.
          </p>
          <ArrowLink href="/workbenches">Learn about Workbenches</ArrowLink>
        </FeatureRow>
      </Section>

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
