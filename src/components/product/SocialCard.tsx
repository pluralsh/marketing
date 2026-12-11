'use client'

import { Logo } from '@/components/ui/Logo'
import { cn } from '@/utils/cn'

import { PluralMark } from './consoleIcons'

/*
 * Social and thumbnail cards (YouTube, LinkedIn, Open Graph): the bold,
 * high-contrast template set, after the marketing team's Telemetry and
 * Devboxes launch artwork. Slides use the calm product shots instead.
 * Diagonal lines and the solid blue pill belong here only, never in a slide
 * shot. See "Social and thumbnails" in docs/product-shots.md.
 */

export const socialFormats = {
  youtube: { width: 1280, height: 720 },
  blog: { width: 1200, height: 655 },
  og: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
} as const

export type SocialFormat = keyof typeof socialFormats

/** Per-format layout, in exact output pixels. */
const layouts = {
  youtube: {
    x: 48,
    bandTop: 32,
    bandBottom: 44,
    header: 108,
    textColumn: 600,
    kicker: 20,
    headline: 64,
    leading: 72,
    pill: 20,
    stacked: false,
  },
  blog: {
    x: 48,
    bandTop: 32,
    bandBottom: 44,
    header: 118,
    textColumn: 520,
    kicker: 16,
    headline: 40,
    leading: 50,
    pill: 19,
    stacked: false,
  },
  og: {
    x: 48,
    bandTop: 28,
    bandBottom: 40,
    header: 100,
    textColumn: 520,
    kicker: 16,
    headline: 42,
    leading: 52,
    pill: 19,
    stacked: false,
  },
  square: {
    x: 56,
    bandTop: 36,
    bandBottom: 44,
    header: 108,
    textColumn: 0,
    kicker: 20,
    headline: 58,
    leading: 68,
    pill: 20,
    stacked: true,
  },
} satisfies Record<SocialFormat, unknown>

/** Colors from the marketing launch artwork. */
export const social = {
  bg: '#171a21',
  band: 'rgba(33, 36, 44, 0.66)',
  panel: '#21242c',
  panelAlt: '#252932',
  line: '#383d47',
  lines: '#4a51f2',
  text: '#f1f1fe',
  light: '#c5c9d2',
  outline: '#a1a5b0',
  blue: '#99daff',
}

/** `stat` is an outlined blue pill; `plain` is bare blue mono text. */
export type SocialPill = { label: string; tone?: 'stat' | 'plain' }

export type SocialCardProps = {
  format: SocialFormat
  /** Outlined pill in the header strip, e.g. "Product update". */
  tag?: string
  kicker: string
  /** Keep it short: 3–6 words for YouTube. */
  headline: React.ReactNode
  /** Right column (or lower panel when square): a scaled shot or big stats. */
  visual?: React.ReactNode
  /** Let the visual fill its pane edge to edge (e.g. `FlowRows`). */
  visualFlush?: boolean
  /** Bottom row: stat pills, then the solid call-to-action pill. */
  pills?: SocialPill[]
  cta?: string
  /** Talking head for YouTube: a photo URL, or a placeholder when empty. */
  speaker?: { src?: string; name?: string }
}

function SpeakerSlot({
  speaker,
  width,
  height,
}: {
  speaker: NonNullable<SocialCardProps['speaker']>
  width: number
  height: number
}) {
  return (
    <div
      className="absolute right-12 bottom-0 z-10 overflow-hidden border-2 border-b-0"
      style={{
        width,
        height,
        borderColor: social.line,
        background: social.panelAlt,
      }}
    >
      {speaker.src ? (
        // Export-only artwork: a plain img keeps the pixels exact.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={speaker.src}
          alt={speaker.name ?? ''}
          className="size-full object-cover object-top"
        />
      ) : (
        <div
          className="flex size-full flex-col items-center justify-end gap-3 pb-8 font-mono text-[16px]"
          style={{ color: social.outline }}
        >
          <svg
            viewBox="0 0 120 140"
            width={width * 0.62}
            aria-hidden="true"
            fill={social.line}
          >
            <circle
              cx="60"
              cy="44"
              r="30"
            />
            <path d="M8 140c0-34 23-58 52-58s52 24 52 58z" />
          </svg>
          SPEAKER PHOTO
        </div>
      )}
    </div>
  )
}

/**
 * A product shot shrunk for a card. Shots are built for ~560px, so `zoom`
 * keeps their layout intact; the panel crops whatever bleeds off it.
 */
export function ShotVisual({
  zoom = 0.8,
  width = 560,
  children,
}: React.PropsWithChildren<{ zoom?: number; width?: number }>) {
  return (
    <div
      className="shrink-0"
      style={{ width, zoom }}
    >
      {children}
    </div>
  )
}

/** Big blue mono stats with a label under each. */
export function BigStats({
  stats,
  size = 112,
  row,
}: {
  stats: { value: string; label: string }[]
  size?: number
  /** Side by side (square cards) instead of stacked. */
  row?: boolean
}) {
  return (
    <div
      className={cn(
        'flex justify-center self-center',
        row ? 'flex-row items-center gap-20' : 'flex-col gap-[0.3em]'
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col"
        >
          <span
            className="font-mono leading-none font-medium"
            style={{ fontSize: size, color: social.blue }}
          >
            {stat.value}
          </span>
          <span
            className="mt-2 text-[22px]"
            style={{ color: social.light }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

export type FlowRow = {
  /** Where the work comes from: tool logos in dark tiles, with labels. */
  from: { logo: React.ReactNode; label: string }[]
  /** What Plural turns it into, with a blue mono stat. */
  to: { title: string; stat: string }
}

function Tile({ children }: React.PropsWithChildren) {
  return (
    <span
      className="flex size-11 shrink-0 items-center justify-center rounded-[10px]"
      style={{ background: social.bg }}
    >
      {children}
    </span>
  )
}

/**
 * Rows of tool logos → arrow → a Plural result with a blue stat, as in the
 * Telemetry launch hero. Use with `visualFlush`.
 */
export function FlowRows({ rows }: { rows: FlowRow[] }) {
  return (
    <div className="flex w-full flex-col">
      {rows.map((row, i) => (
        <div
          key={row.to.title}
          className="grid flex-1 grid-cols-[200px_52px_minmax(0,1fr)] items-center px-8"
          style={{
            borderTop: i > 0 ? `1px solid ${social.line}` : undefined,
          }}
        >
          <span className="flex flex-col gap-2">
            {row.from.map((item) => (
              <span
                key={item.label}
                className="flex items-center gap-3.5 text-[19px] leading-tight"
                style={{ color: social.light }}
              >
                <Tile>{item.logo}</Tile>
                {item.label}
              </span>
            ))}
          </span>
          <svg
            className="justify-self-center"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke={social.blue}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12h15M13 6l6 6-6 6" />
          </svg>
          <span className="flex items-center gap-3">
            <Tile>
              <PluralMark
                size={24}
                className="fill-[#f1f1fe]"
              />
            </Tile>
            <span className="flex min-w-0 flex-col gap-1">
              <span
                className="text-[21px] leading-tight font-bold"
                style={{ color: social.text }}
              >
                {row.to.title}
              </span>
              <span
                className="font-mono text-[15px] leading-tight"
                style={{ color: social.blue }}
              >
                {row.to.stat}
              </span>
            </span>
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * Social card at its exact pixel size: diagonal lines under a translucent
 * band, a header strip (wordmark and tag pill), a bordered panel (mono
 * kicker and headline, plus a visual) and a bottom row of stat pills and a
 * solid call to action.
 */
export function SocialCard({
  format,
  tag,
  kicker,
  headline,
  visual,
  visualFlush,
  pills = [],
  cta,
  speaker,
}: SocialCardProps) {
  const { width, height } = socialFormats[format]
  const l = layouts[format]
  const hasBottom = pills.length > 0 || !!cta

  const text = (
    <div
      className="flex flex-col justify-center gap-4"
      style={
        l.stacked
          ? { padding: `0 ${l.x}px` }
          : {
              flex: `0 0 ${visual ? l.textColumn : width - l.x * 2}px`,
              padding: '28px 44px',
              background: social.panel,
              borderRight: visual ? `2px solid ${social.line}` : undefined,
            }
      }
    >
      <span
        className="font-mono uppercase"
        style={{ fontSize: l.kicker, lineHeight: 1.2, color: social.blue }}
      >
        {kicker}
      </span>
      <h1
        className="m-0 font-mono font-medium text-balance"
        style={{
          fontSize: l.headline,
          lineHeight: `${l.leading}px`,
          letterSpacing: '-0.25px',
          color: social.text,
        }}
      >
        {headline}
      </h1>
    </div>
  )

  const visualPane = visual && (
    <div
      className={cn(
        'relative isolate flex min-h-0 min-w-0 flex-1 overflow-hidden',
        l.stacked && 'justify-center'
      )}
      style={{
        background: social.panelAlt,
        padding: visualFlush ? 0 : '32px 0 0 36px',
      }}
    >
      {visual}
    </div>
  )

  return (
    <div
      className="font-console relative overflow-hidden"
      style={{
        width,
        height,
        color: social.text,
        background: `repeating-linear-gradient(284deg, ${social.lines} 0 2px, ${social.bg} 2px 46px)`,
      }}
    >
      <div
        className="absolute inset-x-0 flex flex-col gap-6"
        style={{
          top: l.bandTop,
          bottom: l.bandBottom,
          paddingBottom: hasBottom ? 28 : 0,
          background: social.band,
        }}
      >
        <header
          className="flex shrink-0 items-center gap-8 border-y"
          style={{
            height: l.header,
            padding: `0 ${l.x}px`,
            background: social.bg,
            borderColor: social.line,
          }}
        >
          <Logo className="h-[50px] w-auto shrink-0 text-[#f1f1fe] [&_.fill-logo-mark]:fill-[#f1f1fe]" />
          {tag && (
            <span
              className="flex h-[52px] items-center border px-[22px] text-[20px] uppercase"
              style={{
                borderColor: social.outline,
                borderRadius: 18,
                letterSpacing: 1,
                color: social.light,
              }}
            >
              {tag}
            </span>
          )}
        </header>

        {l.stacked && text}

        <main
          className={cn(
            'flex min-h-0 flex-1 overflow-hidden border-2',
            l.stacked ? 'flex-col' : 'flex-row'
          )}
          style={{
            margin: `0 ${l.x}px`,
            borderColor: social.line,
            marginBottom: hasBottom ? 0 : 28,
          }}
        >
          {!l.stacked && text}
          {visualPane}
        </main>

        {hasBottom && (
          <footer
            className="flex shrink-0 items-center justify-between gap-6 font-mono"
            style={{ margin: `0 ${l.x}px`, fontSize: l.pill, lineHeight: 1.2 }}
          >
            <span className="flex items-center gap-6">
              {pills.map((pill) =>
                pill.tone === 'stat' ? (
                  <span
                    key={pill.label}
                    className="rounded-full border-2 px-5 py-3 uppercase"
                    style={{ borderColor: social.blue, color: social.blue }}
                  >
                    {pill.label}
                  </span>
                ) : (
                  <span
                    key={pill.label}
                    className="uppercase"
                    style={{ color: social.blue, fontSize: l.pill + 3 }}
                  >
                    {pill.label}
                  </span>
                )
              )}
            </span>
            {cta && (
              <span
                className="shrink-0 rounded-full border-2 px-[22px] py-3"
                style={{
                  background: social.blue,
                  borderColor: social.blue,
                  color: '#000',
                }}
              >
                {cta} →
              </span>
            )}
          </footer>
        )}
      </div>

      {speaker && (
        <SpeakerSlot
          speaker={speaker}
          width={300}
          height={height * 0.6}
        />
      )}
    </div>
  )
}
