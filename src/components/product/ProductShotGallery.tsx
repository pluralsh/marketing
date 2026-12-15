'use client'

import { MotionConfig } from 'motion/react'

import {
  ApprovePanel,
  ConfigurePanel,
  InvestigatePanel,
} from './AgentFlowPanels'
import { ContextShot, GovernedShot, SandboxShot } from './BenefitShots'
import {
  PrApprovalSnippet,
  SentinelSweepSnippet,
  TriggerSnippet,
  UpgradePrepSnippet,
} from './ConsoleSnippets'
import type { ShotTheme } from './shotKit'
import { socialCards } from './SocialCards'
import { socialFormats } from './SocialCard'
import { StaticShotsContext } from './useLoopPhase'
import { StacksRecommendationShot, UpgradeWindowShot } from './WindowShots'

type GalleryShot = {
  /** Stable id, used in element ids and export file names. */
  id: string
  name: string
  /** CSS width the shot is rendered (and exported) at. */
  width: number
  render: (theme: ShotTheme) => React.ReactNode
  /** Also export a 16:10 slide crop. */
  slide?: (theme: ShotTheme) => React.ReactNode
}

const SLIDE = { width: 1120, height: 700 }

export const galleryShots: GalleryShot[] = [
  {
    id: 'window-stacks-recommendation',
    name: 'Window: stacks recommendation to PR',
    width: 880,
    render: (theme) => <StacksRecommendationShot theme={theme} />,
    slide: (theme) => (
      <StacksRecommendationShot
        theme={theme}
        slide
      />
    ),
  },
  {
    id: 'window-upgrade-assistant',
    name: 'Window: Upgrade Assistant',
    width: 880,
    render: (theme) => <UpgradeWindowShot theme={theme} />,
    slide: (theme) => (
      <UpgradeWindowShot
        theme={theme}
        slide
      />
    ),
  },
  {
    id: 'hero-pr-approval',
    name: 'Hero: PR approval',
    width: 600,
    render: (theme) => <PrApprovalSnippet theme={theme} />,
  },
  {
    id: 'upgrade-prep',
    name: 'Upgrade Assistant',
    width: 600,
    render: (theme) => <UpgradePrepSnippet theme={theme} />,
  },
  {
    id: 'sentinel-sweep',
    name: 'Sentinels',
    width: 600,
    render: (theme) => <SentinelSweepSnippet theme={theme} />,
  },
  {
    id: 'workbench-triggers',
    name: 'Workbenches: triggers',
    width: 600,
    render: (theme) => <TriggerSnippet theme={theme} />,
  },
  {
    id: 'benefit-sandbox',
    name: 'Benefit: secure sandbox',
    width: 400,
    render: (theme) => <SandboxShot theme={theme} />,
  },
  {
    id: 'benefit-context',
    name: 'Benefit: grounded context',
    width: 400,
    render: (theme) => <ContextShot theme={theme} />,
  },
  {
    id: 'benefit-governed',
    name: 'Benefit: governed',
    width: 400,
    render: (theme) => <GovernedShot theme={theme} />,
  },
  {
    id: 'step-configure',
    name: 'Step 1: configure',
    width: 420,
    render: (theme) => <ConfigurePanel theme={theme} />,
  },
  {
    id: 'step-investigate',
    name: 'Step 2: investigate',
    width: 420,
    render: (theme) => <InvestigatePanel theme={theme} />,
  },
  {
    id: 'step-approve',
    name: 'Step 3: approve',
    width: 420,
    render: (theme) => <ApprovePanel theme={theme} />,
  },
]

const themes: ShotTheme[] = ['dark', 'light']

function Frame({
  id,
  width,
  height,
  social,
  children,
}: React.PropsWithChildren<{
  id: string
  width: number
  height?: number
  /** Social cards export at 1x, at their exact pixel size. */
  social?: boolean
}>) {
  return (
    <figure className="m-0 flex flex-col gap-2">
      <figcaption className="font-mono text-[11px] text-[#5D6373]">
        {id}
      </figcaption>
      <div
        id={id}
        data-shot={id}
        data-social={social ? '' : undefined}
        style={{ width, height }}
        className="shrink-0"
      >
        {children}
      </div>
    </figure>
  )
}

/**
 * Every product shot on its own, in both themes. See the internal
 * product-shots page and scripts/export-product-shots.mjs.
 */
export function ProductShotGallery({ isStatic }: { isStatic: boolean }) {
  return (
    <StaticShotsContext.Provider value={isStatic}>
      <MotionConfig reducedMotion={isStatic ? 'always' : 'never'}>
        {isStatic && (
          // Freeze CSS animations too (spinners, color transitions).
          <style>{`[data-static] *, [data-static] *::before, [data-static] *::after { animation: none !important; transition: none !important; }`}</style>
        )}
        <div
          data-static={isStatic ? '' : undefined}
          data-shots-ready
          className="min-h-screen bg-[#E9EAEE] px-8 py-10 text-[#1F232C]"
        >
          <header className="mb-10 max-w-[720px]">
            <h1 className="m-0 text-[22px] font-medium">Product shots</h1>
            <p className="m-0 mt-2 text-[14px] text-[#5D6373]">
              Internal gallery for image exports. Every shot in both themes with
              a stable id.{' '}
              {isStatic ? (
                <a href="?">Show animated</a>
              ) : (
                <a href="?static=1">Show finished states (static)</a>
              )}
              . Export with <code>npm run export:product-shots</code>.
            </p>
          </header>
          <div className="flex flex-col gap-14">
            {galleryShots.map(({ slide, ...shot }) => (
              <section
                key={shot.id}
                className="flex flex-col gap-4"
              >
                <h2 className="m-0 text-[15px] font-medium">{shot.name}</h2>
                <div className="flex flex-wrap items-start gap-8">
                  {themes.map((theme) => (
                    <Frame
                      key={theme}
                      id={`${shot.id}--${theme}`}
                      width={shot.width}
                    >
                      {shot.render(theme)}
                    </Frame>
                  ))}
                </div>
                {slide && (
                  <div className="flex flex-wrap items-start gap-8">
                    {themes.map((theme) => (
                      <Frame
                        key={theme}
                        id={`${shot.id}--slide--${theme}`}
                        width={SLIDE.width}
                        height={SLIDE.height}
                      >
                        {slide(theme)}
                      </Frame>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          <section className="mt-20 flex flex-col gap-4">
            <h2 className="m-0 text-[18px] font-medium">
              Social and thumbnails
            </h2>
            <p className="m-0 max-w-[720px] text-[14px] text-[#5D6373]">
              Bold cards at their exact pixel sizes (YouTube 1280×720, link card
              1200×630, LinkedIn square 1080×1080). Exported at 1x.
            </p>
            <div className="flex flex-col gap-10">
              {socialCards.map((card) => (
                <Frame
                  key={card.id}
                  id={card.id}
                  {...socialFormats[card.format]}
                  social
                >
                  {card.render()}
                </Frame>
              ))}
            </div>
          </section>
        </div>
      </MotionConfig>
    </StaticShotsContext.Provider>
  )
}
