'use client'

import { PrApprovalSnippet, UpgradePrepSnippet } from './ConsoleSnippets'
import { GitHubLogo, LinearLogo } from './integrationLogos'
import { LinkPreviewCard } from './LinkPreviewCard'
import {
  BigStats,
  FlowRows,
  ShotVisual,
  SocialCard,
  type SocialFormat,
} from './SocialCard'

/*
 * Starter social cards. Copy and numbers come from the agents-for-
 * infrastructure page and the large-bank case study; don't add new stats.
 */

export type SocialCardEntry = {
  /** Stable id, used in element ids and export file names. */
  id: string
  name: string
  format: SocialFormat
  render: () => React.ReactNode
}

function prApproval(format: SocialFormat) {
  return (
    <SocialCard
      format={format}
      tag="Product update"
      kicker="Agents for infrastructure"
      headline="Every change is a PR you approve"
      visual={
        <ShotVisual zoom={format === 'square' ? 0.95 : 0.78}>
          <PrApprovalSnippet theme="dark" />
        </ShotVisual>
      }
      pills={[
        { label: 'Runs in your environment', tone: 'stat' },
        { label: 'You approve the PR' },
      ]}
      cta="See how it works"
    />
  )
}

function bankResults(format: SocialFormat) {
  return (
    <SocialCard
      format={format}
      tag="Customer story"
      kicker="Case study"
      headline="Trusted by one of the largest US banks"
      visual={
        <BigStats
          size={format === 'square' ? 132 : 104}
          row={format === 'square'}
          stats={[
            { value: '$2M', label: 'saved every year' },
            { value: '~30x', label: 'ROI over three years' },
          ]}
        />
      }
      pills={[
        { label: '95% less maintenance', tone: 'stat' },
        { label: '88% lower overhead' },
      ]}
      cta="Read the case study"
    />
  )
}

function upgradeAssistant(format: SocialFormat) {
  const youtube = format === 'youtube'
  return (
    <SocialCard
      format={format}
      tag="Product update"
      kicker="Upgrade Assistant"
      headline="Upgrades in hours, not days"
      visual={
        <ShotVisual zoom={youtube ? 0.95 : 0.8}>
          <UpgradePrepSnippet theme="dark" />
        </ShotVisual>
      }
      pills={
        youtube
          ? []
          : [
              { label: 'Deprecated APIs', tone: 'stat' },
              { label: 'Add-on compatibility' },
            ]
      }
      cta={youtube ? undefined : 'Learn more'}
    />
  )
}

/**
 * Blog hero for "We built a CVE remediation agent with Plural Workbenches"
 * (24 Nov 2026). Every detail is from the post: GitHub code scanning into
 * Linear, an engineer's "plural implement this" comment, and plural-cli
 * PR #792 (two CVEs, merged about 25 minutes after it opened).
 */
function cveRemediation(format: SocialFormat) {
  return (
    <SocialCard
      format={format}
      tag="Product update"
      kicker="Plural Workbenches"
      headline="We built a CVE remediation agent"
      visualFlush
      visual={
        <FlowRows
          rows={[
            {
              from: [
                {
                  logo: (
                    <GitHubLogo
                      size={24}
                      className="text-[#f1f1fe]"
                    />
                  ),
                  label: 'Code scanning',
                },
              ],
              to: { title: 'Plural Workbench', stat: 'CVEs tracked in Linear' },
            },
            {
              from: [
                {
                  logo: (
                    <LinearLogo
                      size={22}
                      className="text-[#f1f1fe]"
                    />
                  ),
                  label: 'Linear ticket',
                },
              ],
              to: {
                title: 'Plural coding agent',
                stat: 'Tested fix, PR opened',
              },
            },
            {
              from: [
                {
                  logo: (
                    <GitHubLogo
                      size={24}
                      className="text-[#f1f1fe]"
                    />
                  ),
                  label: 'CI and review',
                },
              ],
              to: { title: 'plural-cli #792', stat: 'Merged ~25 min later' },
            },
          ]}
        />
      }
      pills={[
        { label: '2 CVEs fixed in one PR', tone: 'stat' },
        { label: 'You keep the merge' },
      ]}
      cta="Read the post"
    />
  )
}

export const socialCards: SocialCardEntry[] = [
  {
    id: 'social-plural--og',
    name: 'Plural: default link preview',
    format: 'og',
    render: () => <LinkPreviewCard />,
  },
  {
    id: 'social-cve-remediation--blog',
    name: 'CVE remediation agent: blog hero',
    format: 'blog',
    render: () => cveRemediation('blog'),
  },
  {
    id: 'social-cve-remediation--og',
    name: 'CVE remediation agent: link card',
    format: 'og',
    render: () => cveRemediation('og'),
  },
  {
    id: 'social-pr-approval--og',
    name: 'PR approval: link card',
    format: 'og',
    render: () => prApproval('og'),
  },
  {
    id: 'social-pr-approval--square',
    name: 'PR approval: LinkedIn square',
    format: 'square',
    render: () => prApproval('square'),
  },
  {
    id: 'social-bank-results--og',
    name: 'Bank case study: link card',
    format: 'og',
    render: () => bankResults('og'),
  },
  {
    id: 'social-bank-results--square',
    name: 'Bank case study: LinkedIn square',
    format: 'square',
    render: () => bankResults('square'),
  },
  {
    id: 'social-upgrade-assistant--og',
    name: 'Upgrade Assistant: link card',
    format: 'og',
    render: () => upgradeAssistant('og'),
  },
  {
    id: 'social-upgrade-assistant--youtube',
    name: 'Upgrade Assistant: YouTube',
    format: 'youtube',
    render: () => upgradeAssistant('youtube'),
  },
  {
    id: 'social-workbenches-video--youtube',
    name: 'Workbenches video: YouTube with speaker',
    format: 'youtube',
    render: () => (
      <SocialCard
        format="youtube"
        tag="Video"
        kicker="Workbenches"
        headline="Build your own DevOps agents"
        visual={
          <ShotVisual zoom={0.9}>
            <PrApprovalSnippet theme="dark" />
          </ShotVisual>
        }
        speaker={{}}
      />
    ),
  },
]
