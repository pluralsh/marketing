import type { Metadata } from 'next'

import {
  FlowBindingShot,
  FlowOverviewShot,
  PreviewFeedbackShot,
  PreviewTemplateShot,
  PrOptInShot,
  ServiceContextShot,
} from '@/components/product/shots/FlowsShots'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { PageHero } from '@/components/sections/PageHero'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { YouTubeEmbed } from '@/components/sections/YouTubeEmbed'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import {
  flowAnchors,
  flowFaq,
  flowLinks,
  insightCells,
  previewBenefits,
  previewDemoVideo,
  previewPrBody,
} from '@/content/products/flows'
import { URLS } from '@/content/site'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/products/flows', {
  title: 'Flows | Plural',
  description:
    'A developer-facing command center for microservices: services, pipelines, PRs, alerts, and a preview environment for every pull request, scoped to the team that owns them.',
})

export default function FlowsPage() {
  return (
    <>
      <PageHero
        eyebrow="Flows"
        title={
          <>
            A command center for your <Accent>microservices</Accent>
          </>
        }
        description="Kubernetes is too much surface area for most developers, who mostly care about a handful of services. A Flow groups related microservices with their pipelines, pull requests, and alerts, and spins up a preview environment for every pull request."
        actions={
          <>
            <ButtonLink
              href={URLS.bookDemo}
              shortcut="B"
            >
              Book a demo
            </ButtonLink>
            <ButtonLink
              href={flowLinks.docs}
              variant="secondary"
              shortcut="D"
            >
              Read the docs
            </ButtonLink>
          </>
        }
      />
      <div className="px-[clamp(12px,2vw,24px)] pb-16">
        <FlowOverviewShot theme="dark" />
      </div>

      <section className="rule-top">
        <FeatureCells
          items={flowAnchors}
          minColumn="260px"
          emphasis
        />
      </section>

      <Section
        id="manage"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="For application teams"
          title="The abstraction layer, without the slapdash of tools"
          description="Platform teams usually cobble together internal UIs, Backstage, and Argo CD to give developers a usable view. Flows provide it natively, on top of the same system that deploys the services."
        />
        <FeatureRow
          title="Services, pipelines, and PRs together"
          media={<ServiceContextShot theme="light" />}
        >
          <p className="m-0">
            Monitor service health, follow how updates move through each
            environment, and see the pull requests behind every deploy. Alerts
            from PagerDuty, Grafana, and other tools show up next to the
            services they affect.
          </p>
        </FeatureRow>
      </Section>

      <section className="rule-top">
        <FeatureCells
          items={insightCells}
          minColumn="240px"
        />
      </section>

      <Section
        id="govern"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <FeatureRow
          titleAs="h2"
          eyebrow="Built-in governance"
          title="“This team owns these services,” in one binding"
          media={<FlowBindingShot theme="dark" />}
        >
          <p className="m-0">
            Set permissions once at the Flow instead of on every component.
            Bindings map to your identity provider groups and propagate to every
            service and pipeline registered with the Flow.
          </p>
          <p className="m-0">
            The same boundary covers every preview environment the Flow creates.
          </p>
          <ArrowLink href={flowLinks.docs}>Create a Flow</ArrowLink>
        </FeatureRow>
      </Section>

      <section
        id="previews"
        className="rule-top scroll-mt-20"
      >
        <SectionHeading
          eyebrow="Preview environments"
          title={
            <>
              A full environment for <Accent>every pull request</Accent>
            </>
          }
          description="For the life of a pull request, Flows run a near clone of your dev environment with that branch’s code. Reviewers click a link instead of pulling a branch, and the shared dev environment stays stable."
          className="px-gutter pt-section pb-10"
        />
        <FeatureCells
          items={previewBenefits}
          minColumn="260px"
        />
      </section>

      <Section className="flex flex-col gap-[clamp(48px,6vw,80px)]">
        <FeatureRow
          title="One custom resource, one line in the PR"
          media={<PreviewTemplateShot theme="light" />}
        >
          <p className="m-0">
            A <code>PreviewEnvironmentTemplate</code> names the dev service to
            clone and what to override: the namespace, the image tag built for
            the commit, and a unique hostname for the PR.
          </p>
          <p className="m-0">
            Opt a pull request in by adding the Flow and template names to its
            description:
          </p>
          <PrOptInShot
            theme="light"
            lines={previewPrBody}
          />
          <ArrowLink href={flowLinks.previews}>
            Set up preview environments
          </ArrowLink>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Feedback on the PR, guardrails on the cluster"
          media={<PreviewFeedbackShot theme="light" />}
        >
          <p className="m-0">
            Plural already receives pull request webhooks and holds your GitHub
            or GitLab credentials, so it redeploys the preview on every push and
            comments on the PR with its status and URL. When the PR closes, the
            preview and its namespace are deleted.
          </p>
          <p className="m-0">
            Previews are GitOps services like any other, with guardrails that
            keep them from leaving their tenant or overwriting the service they
            clone.
          </p>
        </FeatureRow>
        <div className="mx-auto w-full max-w-[880px]">
          <YouTubeEmbed {...previewDemoVideo} />
        </div>
      </Section>

      <Faq items={flowFaq} />

      <CtaBand
        title={
          <>
            Give every team its own <Accent>command center</Accent>
          </>
        }
        description="See Flows on your own services in a 30-minute demo."
      />
    </>
  )
}
