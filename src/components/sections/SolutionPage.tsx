import { CtaBand } from '@/components/sections/CtaBand'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { LinkCards } from '@/components/sections/LinkCards'
import { PageHero } from '@/components/sections/PageHero'
import { ProblemList } from '@/components/sections/ProblemList'
import { Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import {
  StepTimeline,
  type TimelineStep,
} from '@/components/sections/StepTimeline'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import { Icon } from '@/components/ui/Icon'
import { URLS } from '@/content/site'

/*
 * The solution-page skeleton (used by /fleet-management):
 * hero with a product shot, proof, problem, approach (three benefits),
 * features, how it works, resources, CTA. Pass content in; leave a section
 * out by leaving its prop out.
 */

export type SolutionPageContent = {
  hero: {
    eyebrow: string
    title: React.ReactNode
    description: string
    /** Second button; defaults to "See how it works". */
    secondaryLabel?: string
    /** Second button to any page; replaces the "See how it works" button. */
    secondary?: { label: string; href: string }
    media: React.ReactNode
    /**
     * 'split' (default) puts a cropped shot beside the text. 'stacked' puts a
     * full console screen under it at full width, as on content pages.
     */
    layout?: 'split' | 'stacked'
    /** Overrides on the h1, e.g. a wider max width for a longer title. */
    titleClassName?: string
  }
  /** Social proof, e.g. <ResultsInfographic />. */
  proof?: React.ReactNode
  problem?: { title: string; items: string[] }
  approach?: {
    /** Section label; defaults to "The Plural approach". */
    eyebrow?: string
    title: React.ReactNode
    benefits: {
      eyebrow: string
      icon: string
      title: string
      body: string
      visual: React.ReactNode
    }[]
  }
  /** Optional heading above the feature rows. */
  featuresTitle?: React.ReactNode
  features?: {
    eyebrow: string
    title: string
    body: React.ReactNode
    media: React.ReactNode
    link?: { label: string; href: string }
  }[]
  /** Extra section after the features, e.g. <PlatformStack />. */
  afterFeatures?: React.ReactNode
  howItWorks?: { title: string; steps: TimelineStep[] }
  resources?: {
    label: string
    title: string
    description?: string
    href: string
  }[]
  cta: React.ReactNode
}

export function SolutionPage({ content }: { content: SolutionPageContent }) {
  const {
    hero,
    proof,
    problem,
    approach,
    featuresTitle,
    features,
    afterFeatures,
    howItWorks,
    resources,
    cta,
  } = content

  return (
    <>
      {hero.layout === 'stacked' ? (
        <>
          <PageHero
            eyebrow={hero.eyebrow}
            title={hero.title}
            titleClassName={hero.titleClassName}
            description={hero.description}
            actions={
              <>
                <ButtonLink
                  href={URLS.bookDemo}
                  shortcut="B"
                >
                  Book a demo
                </ButtonLink>
                {hero.secondary ? (
                  <ButtonLink
                    href={hero.secondary.href}
                    variant="secondary"
                  >
                    {hero.secondary.label}
                  </ButtonLink>
                ) : (
                  howItWorks && (
                    <ButtonLink
                      href="#how-it-works"
                      variant="secondary"
                    >
                      {hero.secondaryLabel ?? 'See how it works'}
                    </ButtonLink>
                  )
                )}
              </>
            }
          />
          <div className="px-[clamp(12px,2vw,24px)] pb-16">{hero.media}</div>
        </>
      ) : (
        <div className="grid grid-cols-1 items-center lg:grid-cols-2">
          <PageHero
            eyebrow={hero.eyebrow}
            title={hero.title}
            titleClassName={hero.titleClassName}
            description={hero.description}
            className="lg:pb-[clamp(56px,8vw,96px)]"
            actions={
              <>
                <ButtonLink
                  href={URLS.bookDemo}
                  shortcut="B"
                >
                  Book a demo
                </ButtonLink>
                {hero.secondary ? (
                  <ButtonLink
                    href={hero.secondary.href}
                    variant="secondary"
                  >
                    {hero.secondary.label}
                  </ButtonLink>
                ) : (
                  howItWorks && (
                    <ButtonLink
                      href="#how-it-works"
                      variant="secondary"
                    >
                      {hero.secondaryLabel ?? 'See how it works'}
                    </ButtonLink>
                  )
                )}
              </>
            }
          />
          <div className="px-gutter pb-12 lg:pt-[clamp(56px,8vw,96px)] lg:pl-0">
            {hero.media}
          </div>
        </div>
      )}

      {proof && <Section>{proof}</Section>}

      {problem && (
        <Section className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <SectionHeading
            eyebrow="Problem"
            title={problem.title}
          />
          <ProblemList items={problem.items} />
        </Section>
      )}

      {approach && (
        <section className="rule-top">
          <SectionHeading
            eyebrow={approach.eyebrow ?? 'The Plural approach'}
            title={approach.title}
            className="px-gutter pt-section pb-10"
          />
          <div className="px-gutter grid gap-6 pb-[clamp(48px,6vw,80px)] md:grid-cols-3">
            {approach.benefits.map((benefit) => (
              <article
                key={benefit.title}
                className="border-line bg-surface flex flex-col overflow-hidden rounded-sm border"
              >
                {benefit.visual}
                <div className="flex flex-col gap-2.5 p-6">
                  <span className="text-accent-ink flex items-center gap-2">
                    <Icon
                      path={benefit.icon}
                      size={18}
                    />
                    <span className="text-label">{benefit.eyebrow}</span>
                  </span>
                  <h3 className="m-0 text-[19px] font-medium">
                    {benefit.title}
                  </h3>
                  <p className="text-body m-0 text-[15px]">{benefit.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {features && (
        <Section className="flex flex-col gap-[clamp(64px,8vw,112px)]">
          {featuresTitle && <SectionHeading title={featuresTitle} />}
          {features.map((feature, i) => (
            <FeatureRow
              key={feature.title}
              reverse={i % 2 === 1}
              eyebrow={feature.eyebrow}
              title={feature.title}
              media={feature.media}
            >
              <p className="m-0">{feature.body}</p>
              {feature.link && (
                <ArrowLink href={feature.link.href}>
                  {feature.link.label}
                </ArrowLink>
              )}
            </FeatureRow>
          ))}
        </Section>
      )}

      {afterFeatures && <Section ruled={false}>{afterFeatures}</Section>}

      {howItWorks && (
        <section
          id="how-it-works"
          className="rule-top scroll-mt-20"
        >
          <SectionHeading
            eyebrow="How it works"
            title={howItWorks.title}
            className="px-gutter pt-section pb-10"
          />
          <StepTimeline steps={howItWorks.steps} />
        </section>
      )}

      {resources && (
        <section className="rule-top">
          <SectionHeading
            title="Go deeper"
            size="lg"
            className="px-gutter pt-section pb-10"
          />
          <LinkCards items={resources} />
        </section>
      )}

      <CtaBand title={cta} />
    </>
  )
}
