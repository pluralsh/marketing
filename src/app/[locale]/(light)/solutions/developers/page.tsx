import type { Metadata } from 'next'

import { ContextShot, GovernedShot } from '@/components/product/BenefitShots'
import { TriggerSnippet } from '@/components/product/ConsoleSnippets'
import { DevboxFleetMock } from '@/components/product/DevboxMock'
import { ShotPlaceholder } from '@/components/product/ShotPlaceholder'
import { SelfServeSnippet } from '@/components/product/SolutionSnippets'
import { Accent } from '@/components/sections/Section'
import {
  SolutionPage,
  type SolutionPageContent,
} from '@/components/sections/SolutionPage'
import { solutionIcons } from '@/content/solutionDraftShared'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/solutions/developers', {
  title: 'Plural for developers | Plural',
  description:
    'Self-serve the infrastructure you need from golden paths your platform team defines. Every request runs through GitOps, so it’s fast for you and governed for them.',
  // Draft: keep it out of search until the copy is final and it's linked.
  noindex: true,
})

const content: SolutionPageContent = {
  hero: {
    eyebrow: 'For developers',
    title: (
      <>
        Self-serve infrastructure <Accent>without the tickets</Accent>
      </>
    ),
    description:
      'Spin up the environments, databases and services you need from golden paths your platform team defines. Every request runs through GitOps, so it’s fast for you and governed for them. Agents and Devboxes help you debug and ship without waiting on anyone.',
    media: <SelfServeSnippet />,
  },
  problem: {
    title: 'Waiting on infrastructure slows every team down.',
    items: [
      {
        title: 'Every new environment starts with a ticket and a wait.',
        command: 'open ticket: staging database',
        outcomes: [
          { label: 'Queued', tone: 'warning' },
          { label: 'Day 4', tone: 'warning' },
        ],
      },
      {
        title: 'Each team provisions differently, so environments drift.',
        command: 'terraform apply',
        outcomes: [
          { label: 'Unreviewed', tone: 'warning' },
          { label: 'Drift' },
        ],
      },
      {
        title: 'Debugging production means asking someone with access.',
        command: 'kubectl logs payments-api -n prod',
        outcomes: [{ label: 'Forbidden' }],
      },
    ],
  },
  approach: {
    title: (
      <>
        Fast for you, <Accent>governed</Accent> for them
      </>
    ),
    benefits: [
      {
        eyebrow: 'Self-serve',
        icon: solutionIcons.catalog,
        title: 'Golden paths, not tickets',
        body: 'Pick from a service catalog your platform team defines once, for data infrastructure, app deployment and more.',
        visual: (
          <ShotPlaceholder
            compact
            brief="Service catalog grid: Postgres, Redis, preview environment, each with a Request button."
          />
        ),
      },
      {
        eyebrow: 'Governed',
        icon: solutionIcons.shield,
        title: 'Every request is a pull request',
        body: 'Requests run through GitOps, so they’re auditable, compliant and reusable across teams.',
        visual: <GovernedShot />,
      },
      {
        eyebrow: 'In context',
        icon: solutionIcons.layers,
        title: 'Debug with full context',
        body: 'Agents work from a live map of your clusters, cloud, Terraform and GitOps state, so you get answers without hunting for access.',
        visual: <ContextShot />,
      },
    ],
  },
  features: [
    {
      eyebrow: 'Self-service',
      title: 'Service catalogs built for scale',
      body: 'Use the default catalog to get started, or codify your own best practices so every team provisions the same way. Developers move fast; platform teams keep governance and reliability.',
      media: (
        <ShotPlaceholder
          theme="dark"
          brief="Catalog item form filling in, then a PR with policy checks passing."
        />
      ),
      link: {
        label: 'Explore self-service',
        href: '/products/self-service-automations',
      },
    },
    {
      eyebrow: 'Devboxes',
      title: 'Cloud dev environments for you and your agents',
      body: 'Each Devbox is a working VM with Docker ready from the first boot, in your own cloud. Build, run and test changes before a pull request ever reaches review.',
      media: <DevboxFleetMock />,
      link: { label: 'Explore Devboxes', href: '/products/devboxes' },
    },
    {
      eyebrow: 'Workbenches',
      title: 'Hand routine fixes to agents',
      body: 'Kick off an agent from Linear, Slack or PagerDuty to fix a CVE or triage an incident. It comes back with a pull request for you to review.',
      media: <TriggerSnippet />,
      link: { label: 'Explore Workbenches', href: '/workbenches' },
    },
  ],
  howItWorks: {
    title: 'From request to running',
    steps: [
      {
        title: 'Pick a golden path',
        body: 'Choose what you need from the catalog and fill in a few fields.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Catalog item with environment, size and team fields."
          />
        ),
      },
      {
        title: 'Plural opens the PR',
        body: 'Your request becomes a pull request that runs policy checks automatically.',
        panel: (
          <ShotPlaceholder
            compact
            brief="PR with policy checks running, then passing."
          />
        ),
      },
      {
        title: 'It’s running',
        body: 'Once it merges, Plural deploys it and shows you where it’s running.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Service card: payments-db running in staging, with its endpoint."
          />
        ),
      },
    ],
  },
  cta: (
    <>
      Give your developers <Accent>self-service</Accent>
    </>
  ),
}

export default function DevelopersPage() {
  return <SolutionPage content={content} />
}
