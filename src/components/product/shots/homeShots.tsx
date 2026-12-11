import type { ReactNode } from 'react'

import type { ShotTheme } from '../shotKit'

import { VulnerabilitiesShot } from './FleetShots'
import { UpgradePlanShot } from './UpgradeShots'
import {
  CostReportShot,
  DriftCheckShot,
  PrReviewShot,
  SubagentsShot,
} from './WorkbenchesShots'

/**
 * The snippets the homepage's use-case tabs show. Kept apart from
 * `contentShots` so the homepage doesn't ship every page's full-screen demos.
 */
const homeShots = {
  subagents: (theme) => <SubagentsShot theme={theme} />,
  'upgrade-plan': (theme) => <UpgradePlanShot theme={theme} />,
  vulnerabilities: (theme) => <VulnerabilitiesShot theme={theme} />,
  'pr-review': (theme) => <PrReviewShot theme={theme} />,
  'cost-report': (theme) => <CostReportShot theme={theme} />,
  'drift-check': (theme) => <DriftCheckShot theme={theme} />,
} satisfies Record<string, (theme: ShotTheme) => ReactNode>

export type HomeShotId = keyof typeof homeShots

export function HomeShot({ id, theme }: { id: HomeShotId; theme: ShotTheme }) {
  return homeShots[id](theme)
}
