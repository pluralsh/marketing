import type { Metadata } from 'next'

import { ApprovePanel } from '@/components/product/AgentFlowPanels'
import { GovernedShot } from '@/components/product/BenefitShots'
import {
  SentinelSweepSnippet,
  UpgradePrepSnippet,
} from '@/components/product/ConsoleSnippets'
import { ShotPlaceholder } from '@/components/product/ShotPlaceholder'
import { ResultsInfographic } from '@/components/sections/ResultsInfographic'
import { Accent } from '@/components/sections/Section'
import {
  SolutionPage,
  type SolutionPageContent,
} from '@/components/sections/SolutionPage'
import { sharedResources, solutionIcons } from '@/content/solutionDraftShared'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata(
  '/solutions/kubernetes-upgrades',
  {
    title: 'Kubernetes upgrades | Plural',
    description:
      'Plural finds upgrade blockers before you start, opens pull requests to fix them, and rolls upgrades out safely across your fleet.',
    // Draft: keep it out of search until the copy is final and it's linked.
    noindex: true,
  }
)

const content: SolutionPageContent = {
  hero: {
    eyebrow: 'Kubernetes upgrades',
    title: (
      <>
        Ship cluster upgrades in <Accent>hours</Accent>, not days
      </>
    ),
    description:
      'Plural finds deprecated APIs, add-on conflicts and version blockers before you start, opens pull requests to fix them, and rolls upgrades out across dev, staging and prod. Your team reviews and approves; Plural does the prep.',
    media: <UpgradePrepSnippet theme="dark" />,
  },
  proof: <ResultsInfographic />,
  problem: {
    title: 'Managed Kubernetes still leaves the hard parts of upgrades to you.',
    items: [
      {
        title: 'Weeks of research mapping deprecated APIs and add-on versions.',
        command: 'find deprecated APIs --all-clusters',
        outcomes: [
          { label: '38 found', tone: 'warning' },
          { label: 'Across 6 repos', tone: 'neutral' },
        ],
      },
      {
        title: 'Testing integrations, node pools and configs by hand.',
        command: 'run upgrade test plan',
        outcomes: [
          { label: 'Manual', tone: 'warning' },
          { label: 'Senior engineers tied up', tone: 'warning' },
        ],
      },
      {
        title: 'Every delay adds CVEs, audit risk and support fees.',
        command: 'describe-cluster prod-us-east',
        outcomes: [{ label: 'Extended support' }, { label: 'Unpatched CVEs' }],
      },
    ],
  },
  approach: {
    title: (
      <>
        Prepared, validated and <Accent>safe</Accent>
      </>
    ),
    benefits: [
      {
        eyebrow: 'Prepared',
        icon: solutionIcons.check,
        title: 'Know what breaks before you start',
        body: 'Preflight checks scan your GitOps configs, CRDs, add-ons and cluster settings, so issues surface before they reach production.',
        visual: (
          <ShotPlaceholder
            compact
            brief="Preflight list: APIs, add-ons, CRDs, node pools turning green, one flagged."
          />
        ),
      },
      {
        eyebrow: 'Validated',
        icon: solutionIcons.up,
        title: 'Pick the right version every time',
        body: 'Plural recommends the latest compatible release for your add-ons and workloads, and opens pull requests to update your manifests.',
        visual: (
          <ShotPlaceholder
            compact
            brief="Version picker: 1.33 recommended, with compatible add-on versions listed."
          />
        ),
      },
      {
        eyebrow: 'Safe',
        icon: solutionIcons.shield,
        title: 'Roll out in phases',
        body: 'Upgrades move through dev, staging and prod with safety checks, and every change is a pull request you approve.',
        visual: <GovernedShot />,
      },
    ],
  },
  features: [
    {
      eyebrow: 'Deprecated APIs',
      title: 'Catch deprecated APIs before they break things',
      body: 'Plural watches for deprecated API usage across your Git repos and clusters, alerts you early, and opens pull requests with the fix.',
      media: (
        <ShotPlaceholder
          theme="dark"
          brief="Deprecated API found in a Helm chart, then a PR replacing it with the supported version."
        />
      ),
    },
    {
      eyebrow: 'Add-on compatibility',
      title: 'Manage add-on compatibility automatically',
      body: 'An extensible compatibility database covers official and third-party add-ons, so you see version requirements and conflicts at a glance instead of reading changelogs.',
      media: (
        <ShotPlaceholder
          theme="dark"
          brief="Add-on table: cert-manager, ingress-nginx, Istio with current, required and status chips."
        />
      ),
    },
    {
      eyebrow: 'Sentinels',
      title: 'Catch regressions after every upgrade',
      body: 'Sentinels run integration tests across any set of clusters after an upgrade, and use AI to review logs and resource health against rules your team keeps in Git.',
      media: <SentinelSweepSnippet />,
      link: { label: 'Explore Sentinels', href: '/products/sentinels' },
    },
  ],
  howItWorks: {
    title: 'From preflight to production',
    steps: [
      {
        title: 'Run preflight checks',
        body: 'Plural scans every cluster you plan to upgrade and lists blockers by impact.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Blocker list sorted by impact, with the top one expanded."
          />
        ),
      },
      {
        title: 'Approve the fixes',
        body: 'Each blocker arrives as a pull request that explains what changed and why.',
        panel: <ApprovePanel />,
      },
      {
        title: 'Roll out across the fleet',
        body: 'Upgrades move through dev, staging and prod, with progress and alerts along the way.',
        panel: (
          <ShotPlaceholder
            compact
            brief="Rollout: dev done, staging running, prod waiting for approval."
          />
        ),
      },
    ],
  },
  resources: sharedResources,
  cta: (
    <>
      Plan your next upgrade <Accent>with Plural</Accent>
    </>
  ),
}

export default function KubernetesUpgradesPage() {
  return <SolutionPage content={content} />
}
