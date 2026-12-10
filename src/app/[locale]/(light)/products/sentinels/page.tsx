import type { Metadata } from 'next'

import {
  IntegrationSuiteShot,
  JunitResultsShot,
  LogTailShot,
  RuleFileShot,
  SentinelRunShot,
  SentinelYamlShot,
} from '@/components/product/shots/SentinelsShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { PageHero } from '@/components/sections/PageHero'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import {
  sentinelAnchors,
  sentinelFaq,
  sentinelLinks,
  triggers,
  sentinelUseCases,
} from '@/content/products/sentinels'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/products/sentinels', {
  title: 'Sentinels | Plural',
  description:
    'Automated, auditable infrastructure validation for Kubernetes. Sentinels combine AI-assisted analysis with deep integration tests across any set of clusters.',
})

export default function SentinelsPage() {
  return (
    <>
      <PageHero
        eyebrow="Sentinels"
        title={
          <>
            Prove every infrastructure change is <Accent>safe</Accent>
          </>
        }
        description="Stop squinting at dashboards and working through a kubectl checklist after every change. Sentinels package AI-assisted analysis and deep integration tests into one automated, auditable check you can run across any set of clusters."
        actions={
          <>
            <ButtonLink
              href={URLS.bookDemo}
              shortcut="B"
            >
              Book a demo
            </ButtonLink>
            <ButtonLink
              href={sentinelLinks.docs}
              variant="secondary"
              shortcut="D"
            >
              Read the docs
            </ButtonLink>
          </>
        }
      />
      <div className="px-[clamp(12px,2vw,24px)] pb-16">
        <SentinelRunShot theme="dark" />
      </div>

      <section className="rule-top">
        <FeatureCells
          items={sentinelAnchors}
          minColumn="260px"
          emphasis
        />
      </section>

      <Section
        id="checks"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Three kinds of checks"
          title="Everything a senior SRE would check, every time"
          description="Combine checks into one sentinel to confirm everything from container scheduling to storage and networking is working as expected."
        />
        <FeatureRow
          eyebrow="AI resource validation"
          title="Deep-dive any resource, graded against your rules"
          media={<RuleFileShot theme="light" />}
        >
          <p className="m-0">
            Point a sentinel at a Deployment, StatefulSet, or any other
            resource. It investigates everything associated with it, including
            logs and related components, and returns a pass or fail.
          </p>
          <p className="m-0">
            Natural-language rule files, versioned in Git, tell the AI what to
            ignore and what counts as failure, so your team’s tribal knowledge
            is applied the same way every time.
          </p>
        </FeatureRow>
        <FeatureRow
          reverse
          eyebrow="Intelligent log tailing"
          title="Catch the failures that only show up over time"
          media={<LogTailShot theme="light" />}
        >
          <p className="m-0">
            Watch error logs in chosen namespaces for a set window after a
            change, and analyze them with the same rule files. It’s the
            automated version of running <code>kubectl logs -f</code> and
            waiting to see if anything breaks.
          </p>
        </FeatureRow>
        <FeatureRow
          eyebrow="Deep integration testing"
          title="Exercise the cluster, don’t just observe it"
          media={<IntegrationSuiteShot theme="light" />}
        >
          <p className="m-0">
            A default suite starts StatefulSets, binds storage volumes, and
            confirms pod-to-pod networking, with no setup required. Bring your
            own Terratest suites to validate the paths that matter to you.
          </p>
        </FeatureRow>
      </Section>

      <section className="rule-top">
        <SectionHeading
          eyebrow="Built for"
          title="The changes that keep platform teams up at night"
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={sentinelUseCases}
          minColumn="260px"
        />
      </section>

      <Section
        id="gitops"
        className="flex flex-col gap-8"
      >
        <SectionHeading
          eyebrow="GitOps native"
          title="Infrastructure tests, versioned like code"
          description="A sentinel isn’t a feature that only lives in a UI. Its checks, rules, and tests are a Kubernetes custom resource in Git, and the whole system is API-driven."
        />
        <FeatureRow media={<SentinelYamlShot theme="dark" />}>
          <div className="flex flex-col gap-3">
            {triggers.map((trigger) => (
              <div
                key={trigger.title}
                className="border-line-strong bg-surface flex flex-col gap-1 rounded-sm border p-4"
              >
                <span className="text-ink font-medium">{trigger.title}</span>
                <span className="text-muted text-sm">{trigger.body}</span>
              </div>
            ))}
          </div>
          <ArrowLink href={sentinelLinks.docs}>
            Set up your first sentinel
          </ArrowLink>
        </FeatureRow>
      </Section>

      <Section
        id="compliance"
        className="flex flex-col gap-8"
      >
        <FeatureRow
          titleAs="h2"
          eyebrow="Compliance"
          title="“Where’s the test from four months ago?” Right here."
          media={<JunitResultsShot theme="light" />}
        >
          <p className="m-0">
            Change management often requires proof that testing happened after
            every significant infrastructure change. Sentinels produce it
            automatically: pull structured JUnit results from the API and
            forward them to your compliance system.
          </p>
          <p className="m-0">
            Results are stored and retrievable, so audits stop being a search
            through old Slack threads and Confluence pages.
          </p>
          <ArrowLink href={sentinelLinks.announcement}>
            Read the announcement
          </ArrowLink>
        </FeatureRow>
      </Section>

      <Faq items={sentinelFaq} />

      <CtaBand
        title={
          <>
            From checklists to <Accent>guarantees</Accent>
          </>
        }
        description="See a sentinel validate an upgrade across your clusters in a 30-minute demo."
      />
    </>
  )
}
