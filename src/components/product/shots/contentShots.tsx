import type { ReactNode } from 'react'

import type { ShotTheme } from '../shotKit'

import { SelfServeSnippet } from '../SolutionSnippets'
import {
  AiInsightsShot,
  ChatToPrShot,
  ExplainWithAiShot,
  InsightSummaryShot,
  SuggestedFixShot,
} from './AiShots'
import { PipelineRolloutShot } from './DevopsSreShots'
import {
  GlobalServiceShot,
  PipelineShot,
  StackRunShot,
  TerraformToHelmShot,
} from './FleetGitopsShots'
import {
  AiChatShot,
  ClusterOverviewShot,
  ClustersTableShot,
  NotificationsShot,
  PolicyViolationsShot,
  RecommendedActionShot,
  SecureAiShot,
  VulnerabilitiesShot,
} from './FleetShots'
import {
  InfraSearchShot,
  PermissionsShot,
  PolicyFixShot,
  StackManifestShot,
  StackPlanShot,
  StackRunsShot,
} from './IacShots'
import {
  DeployServiceShot,
  GovernedPrShot,
  PrAutomationShot,
} from './SelfServiceShots'
import {
  AddonCompatibilityShot,
  AddonRecommendationsShot,
  ApiDeprecationsShot,
  PlatformOverviewShot,
  PreflightShot,
  UpgradePlanShot,
  VersionSelectionShot,
} from './UpgradeShots'
import { PullArchitecture } from '../PullArchitecture'
import { HomeDesktop } from './HomeDesktop'
import { UpgradeDesktop } from './UpgradeDesktop'
import { ClustersDesktop } from './ClustersDesktop'
import { AgentRunsDesktop } from './AgentRunsDesktop'
import { SelfServiceDesktop } from './SelfServiceDesktop'
import { StacksDesktop } from './StacksDesktop'
import { SecurityDesktop } from './SecurityDesktop'
import {
  CostReportShot,
  DriftCheckShot,
  PrReviewShot,
  SubagentsShot,
} from './WorkbenchesShots'

/**
 * Product shots that data-driven pages (`src/content/pages`) can show in place
 * of an image: a section sets `shot: '<id>'` and the page renders it, dark in
 * a hero and light in a feature row.
 */
const contentShots = {
  // Full console screens, for heroes.
  'home-desktop': (theme) => <HomeDesktop theme={theme} />,
  'upgrade-desktop': (theme) => <UpgradeDesktop theme={theme} />,
  'clusters-desktop': (theme) => <ClustersDesktop theme={theme} />,
  'ai-desktop': (theme) => <AgentRunsDesktop theme={theme} />,
  'self-service-desktop': (theme) => <SelfServiceDesktop theme={theme} />,
  'stacks-desktop': (theme) => <StacksDesktop theme={theme} />,
  'security-desktop': (theme) => <SecurityDesktop theme={theme} />,
  'cluster-overview': (theme) => <ClusterOverviewShot theme={theme} />,
  'clusters-table': (theme) => <ClustersTableShot theme={theme} />,
  'policy-violations': (theme) => <PolicyViolationsShot theme={theme} />,
  'recommended-action': (theme) => <RecommendedActionShot theme={theme} />,
  'ai-chat': (theme) => <AiChatShot theme={theme} />,
  'secure-ai': (theme) => <SecureAiShot theme={theme} />,
  notifications: (theme) => <NotificationsShot theme={theme} />,
  subagents: (theme) => <SubagentsShot theme={theme} />,
  'pr-review': (theme) => <PrReviewShot theme={theme} />,
  'cost-report': (theme) => <CostReportShot theme={theme} />,
  'drift-check': (theme) => <DriftCheckShot theme={theme} />,
  vulnerabilities: (theme) => <VulnerabilitiesShot theme={theme} />,
  'upgrade-plan': (theme) => <UpgradePlanShot theme={theme} />,
  preflight: (theme) => <PreflightShot theme={theme} />,
  'api-deprecations': (theme) => <ApiDeprecationsShot theme={theme} />,
  'addon-compatibility': (theme) => <AddonCompatibilityShot theme={theme} />,
  'addon-recommendations': (theme) => (
    <AddonRecommendationsShot theme={theme} />
  ),
  'version-selection': (theme) => <VersionSelectionShot theme={theme} />,
  'platform-overview': (theme) => <PlatformOverviewShot theme={theme} />,
  'pipeline-rollout': (theme) => <PipelineRolloutShot theme={theme} />,
  'insight-summary': (theme) => <InsightSummaryShot theme={theme} />,
  'ai-insights': (theme) => <AiInsightsShot theme={theme} />,
  'suggested-fix': (theme) => <SuggestedFixShot theme={theme} />,
  'explain-with-ai': (theme) => <ExplainWithAiShot theme={theme} />,
  'chat-to-pr': (theme) => <ChatToPrShot theme={theme} />,
  'pr-automation': (theme) => <PrAutomationShot theme={theme} />,
  'governed-pr': (theme) => <GovernedPrShot theme={theme} />,
  'deploy-service': (theme) => <DeployServiceShot theme={theme} />,
  'self-serve': (theme) => <SelfServeSnippet theme={theme} />,
  'global-service': (theme) => <GlobalServiceShot theme={theme} />,
  pipeline: (theme) => <PipelineShot theme={theme} />,
  'stack-runs': (theme) => <StackRunsShot theme={theme} />,
  'stack-manifest': (theme) => <StackManifestShot theme={theme} />,
  'stack-plan': (theme) => <StackPlanShot theme={theme} />,
  'stack-run': (theme) => <StackRunShot theme={theme} />,
  'terraform-to-helm': (theme) => <TerraformToHelmShot theme={theme} />,
  'infra-search': (theme) => <InfraSearchShot theme={theme} />,
  'policy-fix': (theme) => <PolicyFixShot theme={theme} />,
  permissions: (theme) => <PermissionsShot theme={theme} />,
  // A diagram, not a console screen: it has its own light frame.
  'pull-architecture': () => <PullArchitecture />,
} satisfies Record<string, (theme: ShotTheme) => ReactNode>

export type ContentShotId = keyof typeof contentShots

export function ContentShot({
  id,
  theme,
}: {
  id: ContentShotId
  theme: ShotTheme
}) {
  return contentShots[id](theme)
}
