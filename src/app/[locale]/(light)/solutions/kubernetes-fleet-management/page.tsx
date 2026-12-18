import type { Metadata } from 'next'

import { ContextShot } from '@/components/product/BenefitShots'
import {
  SentinelSweepSnippet,
  UpgradePrepSnippet,
} from '@/components/product/ConsoleSnippets'
import { FleetFanout } from '@/components/product/FleetFanout'
import { ShotPlaceholder } from '@/components/product/ShotPlaceholder'
import { FleetOverviewSnippet } from '@/components/product/SolutionSnippets'
import { WorkbenchMock } from '@/components/product/WorkbenchMock'
import { Accent } from '@/components/sections/Section'
import {
  SolutionPage,
  type SolutionPageContent,
} from '@/components/sections/SolutionPage'
import { Quote } from '@/components/sections/Testimonials'
import { SmartLink } from '@/components/ui/SmartLink'
import { testimonials } from '@/content/site'
import { solutionIcons } from '@/content/solutionDraftShared'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata(
  '/solutions/kubernetes-fleet-management',
  {
    title: 'Kubernetes Fleet Management, Automated with AI | Plural',
    description:
      'Manage Kubernetes fleets across cloud, on-prem and edge from one control plane, with AI agents automating operations, and no inbound access. Book a demo.',
    // Draft: keep it out of search until the copy is final and it's linked.
    noindex: true,
  }
)

const DOCS = 'https://docs.plural.sh/plural-features'

/** An inline link inside feature copy. */
function DocLink(props: React.ComponentProps<typeof SmartLink>) {
  return (
    <SmartLink
      className="text-accent-ink underline underline-offset-4"
      {...props}
    />
  )
}

const content: SolutionPageContent = {
  hero: {
    eyebrow: 'Kubernetes fleet lifecycle management',
    title: (
      <>
        Automate cluster operations across your fleet <Accent>with AI</Accent>
      </>
    ),
    description:
      'One control plane to manage every Kubernetes cluster across cloud, on-prem and edge, from provisioning to upgrades. Governed agents take on the toil so your team gets more done. Built for security, with zero inbound access.',
    secondary: {
      label: 'Learn more',
      href: 'https://docs.plural.sh/overview/architecture',
    },
    media: <FleetOverviewSnippet />,
  },
  proof: (
    <Quote
      testimonial={testimonials.mott}
      size="lg"
    />
  ),
  problem: {
    title: 'Kubernetes gets harder with every cluster you add.',
    items: [
      'Clusters span clouds and vendors, with no single view or control across them.',
      'Clusters drift apart, and no one can keep the fleet standard or compliant.',
      'Strict rules on inbound access rule out most SaaS tools.',
    ],
  },
  approach: {
    eyebrow: 'Solution',
    title: (
      <>
        One control plane built for <Accent>consistency and security</Accent>
      </>
    ),
    benefits: [
      {
        eyebrow: 'Unified',
        icon: solutionIcons.layers,
        title: 'Manage every cluster in one place',
        body: 'Run EKS, AKS, GKE, on-prem, and edge clusters from one control plane. One GitOps workflow covers infra and workloads, while AI helps automate routine ops.',
        visual: <ContextShot />,
      },
      {
        eyebrow: 'Consistent',
        icon: solutionIcons.git,
        title: 'Keep the fleet in sync',
        body: 'Define a service once and roll it out to every matching cluster, including new ones as they join, whether you run ten clusters or thousands.',
        visual: (
          <ShotPlaceholder
            compact
            brief="One service definition rolling out to every matching cluster, a new cluster joining and picking it up."
          />
        ),
      },
      {
        eyebrow: 'Secure',
        icon: solutionIcons.shield,
        title: 'Work within your security requirements',
        body: 'No inbound cluster access thanks to pull-based config. Permissions flow down from projects to clusters to services, mapped to your SSO groups.',
        visual: (
          <ShotPlaceholder
            compact
            brief="Clusters connecting out to Plural; permissions flowing from project to cluster to service, mapped to SSO groups."
          />
        ),
      },
    ],
  },
  featuresTitle: (
    <>
      Simplify multi-cluster management with GitOps and{' '}
      <Accent>AI automation</Accent>
    </>
  ),
  features: [
    {
      eyebrow: 'See',
      title: 'Know the state of every cluster at a glance',
      body: (
        <>
          View resources, logs, and cluster health in one{' '}
          <DocLink href={`${DOCS}/kubernetes-dashboard`}>dashboard</DocLink>,
          backed by centralized RBAC and SSO for who can view or make changes.
          Clusters connect out to Plural, bringing private and on-prem fleets
          online without opening network access.
        </>
      ),
      media: (
        <ShotPlaceholder brief="Kubernetes dashboard: resources, logs and health for a cluster, with RBAC-scoped access." />
      ),
    },
    {
      eyebrow: 'Provision',
      title: 'Provision cloud infrastructure through Git',
      body: (
        <>
          <DocLink href={`${DOCS}/stacks-iac-management`}>
            Plural’s IaC management
          </DocLink>{' '}
          brings Terraform and Kubernetes together in one system of record, so
          you don&apos;t have to reconcile data across tools. A single pull
          request can provision your cloud infrastructure and Kubernetes
          clusters using Terraform, Pulumi, or Ansible.
        </>
      ),
      media: (
        <ShotPlaceholder brief="A Stack run from one pull request: Terraform plan for the cloud network and a new Kubernetes cluster." />
      ),
    },
    {
      eyebrow: 'Deploy',
      title: 'Deploy code to any cluster consistently',
      body: (
        <>
          <DocLink href={`${DOCS}/continuous-deployment`}>
            Continuous Deployment
          </DocLink>{' '}
          gets your code to any Kubernetes cluster, anywhere, through PR-driven
          workflows with humans approving each change. With{' '}
          <DocLink href={`${DOCS}/continuous-deployment/global-service`}>
            Global Services
          </DocLink>
          , you define a service once and it runs on every cluster that matches
          your tags, scaling as your fleet grows.
        </>
      ),
      media: <FleetFanout />,
    },
    {
      eyebrow: 'Upgrade',
      title: 'Take the manual work out of cluster upgrades',
      body: (
        <>
          Before each upgrade,{' '}
          <DocLink href={`${DOCS}/k8s-upgrade-assistant`}>
            Upgrade Assistant
          </DocLink>{' '}
          uses AI to do the prep work your team used to do by hand. It flags
          deprecated APIs, checks each add-on against the next Kubernetes
          version and surfaces blockers, so you start with a plan ready to go.
        </>
      ),
      media: <UpgradePrepSnippet />,
    },
    {
      eyebrow: 'Promote',
      title: 'Automate promotions, validated before production',
      body: (
        <>
          <DocLink href={`${DOCS}/continuous-deployment/pipelines`}>
            Pipelines
          </DocLink>{' '}
          move changes from dev to staging to prod and open the PR at each stage
          for you. Checks you set between stages decide when a change moves on,
          such as a manual sign-off or integration tests with{' '}
          <DocLink href={`${DOCS}/plural-ai/sentinels`}>Sentinels</DocLink> to
          validate the change.
        </>
      ),
      media: <SentinelSweepSnippet />,
    },
    {
      eyebrow: 'Agentic workflows',
      title: 'Automate cluster operations with agents',
      body: (
        <>
          Kick off an agent in{' '}
          <DocLink href={`${DOCS}/workbenches`}>Workbenches</DocLink> and let it
          handle routine work like cluster upgrades. Request the next Kubernetes
          version, and within minutes the agent flags blockers, opens the PRs,
          ready for you to review and approve before anything changes.
        </>
      ),
      media: <WorkbenchMock />,
    },
  ],
  resources: [
    {
      label: 'Product page',
      title: 'Fleet-scale GitOps',
      description:
        'How the pull-based architecture works at thousand-cluster scale.',
      href: '/products/fleet-scale-gitops',
    },
    {
      label: 'Blog',
      title: 'Introducing Plural Workbenches: Build-Your-Own Agents for DevOps',
      description: 'Configure and customize agents for your platform workflows',
      href: 'https://www.plural.sh/blog/introducing-plural-workbenches-build-your-own-agents-for-devops/',
    },
    {
      label: 'Docs',
      title: 'IaC management with Stacks',
      description: 'Run Terraform, Pulumi and Ansible through Git.',
      href: `${DOCS}/stacks-iac-management`,
    },
  ],
  cta: (
    <>
      See Plural run <Accent>your</Accent> fleet
    </>
  ),
}

export default function KubernetesFleetManagementPage() {
  return <SolutionPage content={content} />
}
