'use client'

import { PrApprovalSnippet, UpgradePrepSnippet } from './ConsoleSnippets'
import {
  BigStats,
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

export const socialCards: SocialCardEntry[] = [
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
