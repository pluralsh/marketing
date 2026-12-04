import type { Metadata } from 'next'

import { CheckList } from '@/components/sections/CheckList'
import { CodeWindow } from '@/components/sections/CodeWindow'
import { CtaBand } from '@/components/sections/CtaBand'
import { Faq } from '@/components/sections/Faq'
import { FeatureCells } from '@/components/sections/FeatureCells'
import { FeatureRow } from '@/components/sections/FeatureRow'
import { PageHero } from '@/components/sections/PageHero'
import { Panel, PanelLabel, VisualCard } from '@/components/sections/Panel'
import { Accent, Section } from '@/components/sections/Section'
import { SectionHeading } from '@/components/sections/SectionHeading'
import { ArrowLink, ButtonLink } from '@/components/ui/Button'
import {
  devboxAnchors,
  devboxFaq,
  devboxRepos,
  devboxSessionSteps,
  egressRules,
  environmentCards,
  harnesses,
  subscriptions,
  workbenchContext,
} from '@/content/products/devboxes'
import { URLS } from '@/content/site'
import { cn } from '@/utils/cn'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/products/devboxes', {
  title: 'Devboxes | Plural',
  description:
    'Run coding agents in your own cloud. Full sandboxed dev environments for Claude Code, Codex, OpenCode, and Pi that work in the background, on your subscription, with your infrastructure context built in.',
})

function DevboxWindow() {
  return (
    <CodeWindow
      dots
      title="devbox · fuzz-ledger · claude code"
      status="● running 3h12m · laptop closed"
      footer={['Sandboxed VM', 'Egress policy on', 'Your subscription'].map(
        (item) => (
          <span key={item}>{item}</span>
        )
      )}
    >
      <div className="flex flex-wrap">
        <div className="border-code-line flex min-w-0 flex-[3_1_420px] flex-col gap-2 border-r p-4">
          <div className="border-code-line bg-code-panel rounded-xs border px-3 py-2.5 font-sans text-sm">
            <span className="text-code-muted">task · </span>
            Fuzz the ledger parser for 4 hours, fix anything it finds, and open
            a PR.
          </div>
          {devboxSessionSteps.map((step) => (
            <div
              key={step.text}
              className={cn(
                step.kind === 'ok' && 'text-syntax-green',
                step.kind === 'note' && 'text-code-dim'
              )}
            >
              {step.kind === 'cmd' && (
                <span className="text-syntax-teal">$ </span>
              )}
              {step.kind === 'note' && (
                <span className="text-syntax-violet">› </span>
              )}
              {step.kind === 'ok' && '✓ '}
              {step.text}
            </div>
          ))}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
            <span className="text-code-muted">
              Pull request ready for review
            </span>
            <span className="bg-accent inline-flex min-h-8 items-center rounded-[4px] px-3 text-white">
              Review PR #1312
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-[2_1_260px] flex-col">
          <div className="border-code-line text-code-dim border-b px-4 py-2.5">
            workspace
          </div>
          <div className="flex flex-col gap-1.5 px-4 py-3">
            {devboxRepos.map((repo) => (
              <span key={repo}>
                <span className="text-code-muted">~/</span>
                {repo}
              </span>
            ))}
          </div>
          <div className="border-code-line text-code-dim border-y px-4 py-2.5">
            tools
          </div>
          <div className="flex flex-col gap-1.5 px-4 py-3">
            <span>docker · compose</span>
            <span>browser · terminal</span>
            <span>workbench: prometheus, loki, gitops</span>
          </div>
        </div>
      </div>
    </CodeWindow>
  )
}

export default function DevboxesPage() {
  return (
    <>
      <PageHero
        eyebrow="Devboxes"
        title={
          <>
            Run coding agents in <Accent>your own cloud</Accent>
          </>
        }
        description="Devboxes give every coding agent a full, sandboxed dev environment that keeps working after you close your laptop. Bring the agent and subscription you already use, run it on infrastructure you control, and let it tap into everything Plural knows about your stack."
        actions={
          <>
            <ButtonLink
              href={URLS.bookDemo}
              shortcut="B"
            >
              Book a demo
            </ButtonLink>
            <ButtonLink
              href="/workbenches"
              variant="secondary"
              shortcut="W"
            >
              Explore Workbenches
            </ButtonLink>
          </>
        }
      />
      <div className="relative px-[clamp(12px,2vw,24px)] pb-16">
        <div
          aria-hidden="true"
          className="bg-accent/15 absolute inset-x-[15%] top-10 bottom-10 -z-10 blur-3xl"
        />
        <DevboxWindow />
      </div>

      <section className="rule-top">
        <FeatureCells
          items={devboxAnchors}
          minColumn="240px"
          emphasis
        />
      </section>

      <Section
        id="environment"
        className="flex flex-col gap-8"
      >
        <SectionHeading
          eyebrow="Full dev environment"
          title="Everything an engineer’s machine has, from the first boot"
          description="Agents do their best work with the same tools your team uses. Every Devbox is a functional VM with Docker integrated from the start, so agents can build, run, and verify changes before you ever see them."
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3">
          {environmentCards.map((card) => (
            <VisualCard
              key={card.title}
              title={card.title}
              body={card.body}
              visual={
                <Panel className="flex w-full flex-col gap-1 p-3.5 text-xs">
                  {card.lines.map((line) => (
                    <span
                      key={line}
                      className={
                        line.startsWith('✓') ? 'text-success' : 'text-ink'
                      }
                    >
                      {line}
                    </span>
                  ))}
                </Panel>
              }
            />
          ))}
        </div>
      </Section>

      <Section
        id="autonomy"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Safe autonomy"
          title="Hand off the four-hour job. Close your laptop."
          description="Long-running work shouldn’t need you watching a terminal or clicking “approve” every few minutes. Devboxes run in the background, in a sandbox strict enough that agents don’t need a human babysitter."
        />
        <FeatureRow
          title="Strongly sandboxed, with egress controls built in"
          media={
            <Panel className="p-0">
              <div className="border-line flex justify-between border-b px-5 py-3">
                <span>Egress policy · fuzz-ledger</span>
                <span className="text-muted">enforced</span>
              </div>
              {egressRules.map((rule) => (
                <div
                  key={rule.host}
                  className="border-line flex items-center justify-between gap-2 border-b px-5 py-3 last:border-b-0"
                >
                  <span className="text-ink">{rule.host}</span>
                  <span
                    className={cn(
                      'text-xs',
                      rule.allowed ? 'text-success' : 'text-muted'
                    )}
                  >
                    {rule.allowed ? 'allow' : 'deny'}
                  </span>
                </div>
              ))}
            </Panel>
          }
        >
          <p className="m-0">
            Each Devbox is an isolated VM, and egress controls decide exactly
            what it can reach. With the blast radius contained by design, agents
            can run with full autonomy instead of stopping for permission.
          </p>
          <CheckList
            items={[
              'Fuzz for hours, run long migrations, or grind through a test matrix',
              'No laptop in the loop and nothing to keep awake',
              'Check in from anywhere, or take over the terminal when you want',
            ]}
          />
        </FeatureRow>
      </Section>

      <Section
        id="agents"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Bring your own agent"
          title="Your favorite harness. Your existing subscription."
          description="Plural doesn’t lock you into its own agent or resell you tokens. Run the harness your team already likes, paid for with the credits you already have."
        />
        <FeatureRow
          title="Every major harness, no lock-in"
          media={
            <Panel className="flex flex-col gap-4">
              <PanelLabel className="mb-0">Supported harnesses</PanelLabel>
              <div className="flex flex-wrap gap-2">
                {harnesses.map((harness) => (
                  <span
                    key={harness}
                    className="border-line-strong bg-canvas rounded-xs border px-3 py-1.5"
                  >
                    {harness}
                  </span>
                ))}
              </div>
              <div className="border-line flex flex-col gap-2 border-t pt-4 text-xs">
                {subscriptions.map((sub) => (
                  <div
                    key={sub.name}
                    className="flex justify-between gap-2"
                  >
                    <span className="text-ink">{sub.name}</span>
                    <span className="text-accent-ink">→ {sub.detail}</span>
                  </div>
                ))}
              </div>
            </Panel>
          }
        >
          <p className="m-0">
            Use Claude Code, Codex, OpenCode, Pi, or Gemini CLI, and switch
            whenever a better one comes along. Sign in with your Claude or
            ChatGPT subscription, or bring API keys, and spend those credits
            however you like.
          </p>
        </FeatureRow>
      </Section>

      <Section
        id="cloud"
        className="flex flex-col gap-[clamp(48px,6vw,80px)]"
      >
        <SectionHeading
          eyebrow="Bring your own cloud"
          title="Runs where you do, knows what you know"
          description="Devboxes run on infrastructure you control and come wired into Plural’s understanding of your environment."
        />
        <FeatureRow
          title="Open source foundations, any cloud, fully self-hostable"
          media={
            <Panel className="flex flex-col gap-3">
              <PanelLabel className="mb-0">Your network</PanelLabel>
              {[
                ['Plural control plane', 'self-hosted'],
                ['Plural data plane', 'self-hosted'],
                ['Agent Substrate', 'open source'],
                ['Kubernetes', 'AWS · GCP · Azure · on-prem'],
              ].map(([name, detail]) => (
                <div
                  key={name}
                  className="border-line-strong bg-canvas flex flex-wrap justify-between gap-2 rounded-xs border px-3 py-2"
                >
                  <span className="text-ink">{name}</span>
                  <span className="text-muted text-xs">{detail}</span>
                </div>
              ))}
            </Panel>
          }
        >
          <p className="m-0">
            Devboxes are built on Kubernetes and the open source Agent
            Substrate, so they run in any cloud or on any device. Like the rest
            of Plural, both the control plane and the data plane can be
            self-hosted on your own network for total control over code,
            credentials, and data.
          </p>
        </FeatureRow>
        <FeatureRow
          reverse
          title="Your infrastructure context, without an MCP gateway"
          media={
            <Panel className="flex flex-col gap-4">
              <PanelLabel className="mb-0">
                Inherited from your Workbench
              </PanelLabel>
              <CheckList items={workbenchContext} />
            </Panel>
          }
        >
          <p className="m-0">
            Agents are only as good as the context they get. A Devbox inherits
            the observability, infrastructure, and GitOps tools of its
            Workbench, so agents can check a dashboard, read logs, or trace a
            deployment without you building and securing a gateway to expose
            them.
          </p>
          <ArrowLink href="/workbenches">Learn about Workbenches</ArrowLink>
        </FeatureRow>
      </Section>

      <Faq items={devboxFaq} />

      <CtaBand
        title={
          <>
            Give your agents a <Accent>real place to work</Accent>
          </>
        }
        description="See Devboxes run coding agents in your own cloud in a 30-minute demo."
      />
    </>
  )
}
