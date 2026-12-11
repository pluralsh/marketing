import type { Metadata } from 'next'

import { SandboxShot } from '@/components/product/BenefitShots'
import {
  PrApprovalSnippet,
  TriggerSnippet,
} from '@/components/product/ConsoleSnippets'
import { WorkbenchDesktop } from '@/components/product/shots/WorkbenchDesktop'
import {
  AuditTrailShot,
  JobTraceShot,
  ModelChoiceShot,
  PrReviewShot,
  RunbookShot,
  ScopedAccessShot,
  SubagentsShot,
  ToolsShot,
} from '@/components/product/shots/WorkbenchesShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { PageHero } from '@/components/sections/PageHero'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { Quote } from '@/components/sections/Testimonials'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import { SmartLink } from '@/components/ui/SmartLink'
import { testimonials, URLS } from '@/content/site'
import { anchors, triggers, workbenchFaq } from '@/content/workbenches'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/workbenches', {
  title: 'Workbenches | Plural',
  description:
    'Workbenches are always-on agents that investigate alerts, fix environment issues, and close tickets, so lean platform teams can focus on the roadmap.',
})

/** Caption card with a product shot across its top. */
function ShotCard({
  visual,
  title,
  body,
}: {
  visual: React.ReactNode
  title: string
  body: string
}) {
  return (
    <article className="border-line bg-surface flex flex-col overflow-hidden rounded-sm border">
      {visual}
      <div className="flex flex-col gap-1.5 p-5">
        <h3 className="m-0 text-[17px] font-medium">{title}</h3>
        <p className="text-body m-0 text-[15px]">{body}</p>
      </div>
    </article>
  )
}

export default function WorkbenchesPage() {
  return (
    <>
      <PageHero
        align="center"
        size="display-sm"
        eyebrow={
          <SmartLink
            href={URLS.workbenchesAnnouncement}
            className="border-line-strong bg-surface text-ink hover:border-accent inline-flex items-center gap-2.5 rounded-sm border py-1.5 pr-3.5 pl-1.5 no-underline"
          >
            <span className="bg-accent-tint text-accent-ink rounded-xs px-2.5 py-0.5">
              Workbenches
            </span>
            <span className="text-muted">Read the announcement →</span>
          </SmartLink>
        }
        title={
          <>
            DevOps agents you <Accent>build</Accent> for your stack
          </>
        }
        description="Workbenches are always-on agents that investigate alerts, fix environment issues, and close tickets, so lean platform teams can focus on the roadmap."
        actions={
          <>
            <ButtonLink
              href={URLS.bookDemo}
              shortcut="B"
            >
              Book a demo
            </ButtonLink>
            <ButtonLink
              href={URLS.docs}
              variant="secondary"
              shortcut="D"
            >
              Read the docs
            </ButtonLink>
          </>
        }
      />
      <div className="relative px-[clamp(12px,2vw,24px)] pb-16">
        <div
          aria-hidden="true"
          className="bg-accent/20 absolute inset-x-[15%] top-10 bottom-10 -z-10 blur-3xl"
        />
        <div className="mx-auto max-w-[1200px]">
          <WorkbenchDesktop />
        </div>
      </div>

      <section className="rule-top">
        <SectionHeading
          title="The fastest way to put agents on your infrastructure"
          size="lg"
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={anchors}
          minColumn="260px"
          emphasis
        />
      </section>

      <Section
        id="build"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Build your own"
          title="Your tools, your runbooks, your rules"
        />
        <FeatureRow
          title="Connect the tools you already use"
          media={<ToolsShot theme="light" />}
        >
          <p className="m-0">
            Give each workbench exactly the tools it needs: metrics, logs, Git,
            IaC, and ticketing. Nothing more.
          </p>
          <ArrowLink href={URLS.docs}>Explore integrations</ArrowLink>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Purpose-built subagents"
          media={<SubagentsShot theme="light" />}
        >
          <p className="m-0">
            Subagents for observability, infrastructure analysis, and code
            changes work in parallel, so investigations take minutes, not hours.
          </p>
          <ArrowLink href={URLS.workbenchesAnnouncement}>
            How subagents work
          </ArrowLink>
        </FeatureRow>
        <FeatureRow
          title="Your runbooks become the playbook"
          media={<RunbookShot theme="light" />}
        >
          <p className="m-0">
            Point a workbench at the runbooks your team already wrote. Agents
            follow your process, not a generic one.
          </p>
        </FeatureRow>
      </Section>

      <Section
        id="run"
        className="flex flex-col gap-8"
      >
        <SectionHeading
          eyebrow="Always on"
          title="Runs when your infrastructure needs it"
          description="Trigger workbenches from alerts, tickets, schedules, or Slack. Watch every run with built-in dashboards, monitors, and job tracing."
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
          {triggers.map((trigger) => (
            <div
              key={trigger.title}
              className="border-line-strong bg-surface flex flex-col gap-1 rounded-sm border p-4"
            >
              <span className="font-medium">{trigger.title}</span>
              <span className="text-muted text-sm">{trigger.body}</span>
            </div>
          ))}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <TriggerSnippet theme="dark" />
          <JobTraceShot theme="dark" />
        </div>
      </Section>

      <Section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="From alert to PR"
          title="An alert fires, a fix waits for review"
          description="A workbench picks up the alert, finds the cause, and opens a PR. Nothing merges without you."
        />
        <div className="mx-auto w-full max-w-[1080px]">
          <PrApprovalSnippet theme="dark" />
        </div>
      </Section>

      <Section
        id="govern"
        className="flex flex-col gap-8"
      >
        <SectionHeading
          eyebrow="Governed by design"
          title="Autonomy your security team signs off on"
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">
          <ShotCard
            title="Every change is a PR"
            body="Agents propose, humans approve. Nothing ships without review."
            visual={<PrReviewShot theme="light" />}
          />
          <ShotCard
            title="Scoped permissions"
            body="Unified RBAC keeps each workbench inside the bounds you set."
            visual={<ScopedAccessShot theme="light" />}
          />
          <ShotCard
            title="Full audit trail"
            body="Inspect every tool call and decision. No black box."
            visual={<AuditTrailShot theme="light" />}
          />
        </div>
      </Section>

      <Section className="flex justify-center py-[clamp(64px,9vw,120px)]">
        <Quote
          size="lg"
          testimonial={testimonials.upgrades}
          className="max-w-[880px] text-center"
        />
      </Section>

      <Section className="flex flex-col gap-8">
        <SectionHeading
          eyebrow="On your terms"
          title="Runs in your environment, with your model"
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
          <ShotCard
            title="Bring your own LLM"
            body="Use the provider and contract you already have."
            visual={<ModelChoiceShot theme="dark" />}
          />
          <ShotCard
            title="Executes in your clusters"
            body="Agents run server-side next to your infrastructure. No credentials on laptops."
            visual={<SandboxShot theme="dark" />}
          />
        </div>
      </Section>

      <Faq
        title="FAQ"
        items={workbenchFaq}
      />

      <CtaBand
        title={
          <>
            Build your first <Accent>workbench</Accent>
          </>
        }
        description="See one run on your own clusters in a demo."
      />
    </>
  )
}
