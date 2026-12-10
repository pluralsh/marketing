import type { Metadata } from 'next'

import { ApprovePanel } from '@/components/product/AgentFlowPanels'
import { ContextShot, GovernedShot } from '@/components/product/BenefitShots'
import {
  SentinelSweepSnippet,
  UpgradePrepSnippet,
} from '@/components/product/ConsoleSnippets'
import { PullArchitecture } from '@/components/product/PullArchitecture'
import { ShotPlaceholder } from '@/components/product/ShotPlaceholder'
import { FleetOverviewSnippet } from '@/components/product/SolutionSnippets'
import { ResultsInfographic } from '@/components/sections/ResultsInfographic'
import { Accent } from '@/components/sections/Section'
import {
  SolutionPage,
  type SolutionPageContent,
} from '@/components/sections/SolutionPage'
import { sharedResources, solutionIcons } from '@/content/solutionDraftShared'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata(
  '/solutions/kubernetes-fleet-management',
  {
    title: 'Kubernetes fleet management | Plural',
    description:
      'Run every Kubernetes cluster from one place. Deploy with GitOps, keep configuration consistent, and let agents handle routine work as pull requests you approve.',
    // Draft: keep it out of search until the copy is final and it's linked.
    noindex: true,
  }
)

const content: SolutionPageContent = {
  hero: {
    eyebrow: 'Kubernetes fleet management',
    title: (
      <>
        Run every cluster from <Accent>one place</Accent>
      </>
    ),
    description:
      'Plural gives your platform team one control plane for every cluster across cloud, on-prem and edge. Deploy with GitOps, keep configuration consistent, and let agents handle routine upgrades and fixes. Every change arrives as a pull request you approve.',
    media: <FleetOverviewSnippet />,
  },
  proof: <ResultsInfographic />,
  problem: {
    title: 'Clusters multiply faster than your team can manage them.',
    items: [
      {
        title: 'Every cluster drifts a little differently.',
        command: 'diff prod-us-east prod-eu-west',
        outcomes: [{ label: '14 resources differ', tone: 'warning' }],
      },
      {
        title: 'Each cloud and environment needs its own tools and access.',
        command: 'kubectl config get-contexts',
        outcomes: [
          { label: 'EKS', tone: 'neutral' },
          { label: 'GKE', tone: 'neutral' },
          { label: 'AKS', tone: 'neutral' },
          { label: 'On-prem', tone: 'neutral' },
          { label: '4 consoles' },
        ],
      },
      {
        title: 'Upgrades and patches pile up because each one is manual.',
        command: 'list clusters --outdated',
        outcomes: [
          { label: '23 clusters behind' },
          { label: 'Extended support fees', tone: 'warning' },
        ],
      },
    ],
  },
  approach: {
    title: (
      <>
        Consistent, visible and <Accent>automated</Accent>
      </>
    ),
    benefits: [
      {
        eyebrow: 'Consistent',
        icon: solutionIcons.git,
        title: 'Define it once in Git',
        body: 'GitOps keeps configuration uniform across on-prem, cloud and hybrid clusters, with environment-specific templates where you need them.',
        visual: (
          <ShotPlaceholder
            compact
            brief="One Git change fanning out to clusters in three clouds, each turning In sync."
          />
        ),
      },
      {
        eyebrow: 'Visible',
        icon: solutionIcons.eye,
        title: 'See your whole fleet',
        body: 'One view of every cluster’s health, version and resources, with alerts when something needs attention.',
        visual: <ContextShot />,
      },
      {
        eyebrow: 'Automated',
        icon: solutionIcons.agent,
        title: 'Let agents do the routine work',
        body: 'Agents handle upgrades, drift and fixes across the fleet. Every change arrives as a pull request you approve.',
        visual: <GovernedShot />,
      },
    ],
  },
  features: [
    {
      eyebrow: 'Fleet-scale GitOps',
      title: 'Deploy to any cluster, anywhere',
      body: 'One pull-based system reconciles Terraform, Helm and manifests into any cloud, datacenter or edge site, even at thousand-cluster scale.',
      media: <PullArchitecture />,
      link: {
        label: 'Explore fleet-scale GitOps',
        href: '/products/fleet-scale-gitops',
      },
    },
    {
      eyebrow: 'Upgrade Assistant',
      title: 'Upgrade the fleet, not one cluster at a time',
      body: 'Upgrade Assistant pulls deprecated APIs, add-on compatibility and cloud provider insights into one view for every cluster, so your team fixes only what it flags.',
      media: <UpgradePrepSnippet />,
      link: {
        label: 'Explore Upgrade Assistant',
        href: '/solutions/kubernetes-upgrades',
      },
    },
    {
      eyebrow: 'Sentinels',
      title: 'Catch regressions across any set of clusters',
      body: 'Sentinels run integration tests across your fleet after an upgrade or network change, and use AI to review logs and resource health against rules your team keeps in Git.',
      media: <SentinelSweepSnippet />,
      link: { label: 'Explore Sentinels', href: '/products/sentinels' },
    },
  ],
  howItWorks: {
    title: 'From one cluster to your whole fleet',
    steps: [
      {
        title: 'Connect your clusters',
        body: 'Install the Plural agent on any cluster, in any cloud, datacenter or edge site. It connects out over egress-only networking, so you open no inbound access.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Cluster list filling in as agents connect: EKS, GKE, on-prem."
          />
        ),
      },
      {
        title: 'Define your standards in Git',
        body: 'Set configuration, add-ons and policies once. Plural keeps every cluster in line with them.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Global service in Git targeting clusters by tag, with a policy check passing."
          />
        ),
      },
      {
        title: 'Approve what changes',
        body: 'Upgrades, drift fixes and patches arrive as pull requests that explain what changed and why.',
        panel: <ApprovePanel />,
      },
    ],
  },
  resources: sharedResources,
  cta: (
    <>
      See Plural run <Accent>your</Accent> fleet
    </>
  ),
}

export default function KubernetesFleetManagementPage() {
  return <SolutionPage content={content} />
}
