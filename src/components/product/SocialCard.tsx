'use client'

import { cn } from '@/utils/cn'

import { PluralMark } from './consoleIcons'

/*
 * Social and thumbnail cards (YouTube, LinkedIn, Open Graph): the bold,
 * high-contrast template set. Slides use the calm product shots instead.
 * Diagonal lines and the solid blue pill belong here only, never in a slide
 * shot. See "Social and thumbnails" in docs/product-shots.md.
 */

export const socialFormats = {
  youtube: { width: 1280, height: 720 },
  og: { width: 1200, height: 630 },
  square: { width: 1080, height: 1080 },
} as const

export type SocialFormat = keyof typeof socialFormats

/** Per-format layout, in exact output pixels. */
const layouts = {
  youtube: { pad: 48, headline: 68, kicker: 18, gap: 28, stacked: false },
  og: { pad: 44, headline: 52, kicker: 16, gap: 24, stacked: false },
  square: { pad: 56, headline: 72, kicker: 18, gap: 32, stacked: true },
} satisfies Record<SocialFormat, unknown>

export const social = {
  bg: '#171a21',
  band: 'rgb(33 36 44 / 0.86)',
  line: '#383d47',
  lines: '#4a51f2',
  text: '#f1f1fe',
  muted: '#a1a5b0',
  blue: '#99daff',
}

export type SocialPill = { label: string; tone?: 'stat' | 'plain' }

export type SocialCardProps = {
  format: SocialFormat
  /** Outlined pill in the header strip, e.g. "Product update". */
  tag?: string
  kicker: string
  /** Keep it short: 3–6 words for YouTube. */
  headline: React.ReactNode
  /** Right column (or lower half when square): a scaled shot or big stats. */
  visual?: React.ReactNode
  /** Bottom row: stat pills, then the solid call-to-action pill. */
  pills?: SocialPill[]
  cta?: string
  /** Talking head for YouTube: a photo URL, or a placeholder when empty. */
  speaker?: { src?: string; name?: string }
}

/** Diagonal purple lines under a translucent band (social cards only). */
function Backdrop() {
  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(284deg, ${social.lines} 0 2px, transparent 2px 46px)`,
          opacity: 0.55,
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-y-0 right-[5%] left-[5%]"
        style={{ background: social.band }}
      />
    </>
  )
}

function Pill({
  tone = 'plain',
  size,
  children,
}: React.PropsWithChildren<{
  tone?: 'stat' | 'plain' | 'cta' | 'tag'
  size: number
}>) {
  return (
    <span
      className={cn(
        'font-console-mono inline-flex items-center rounded-full border font-medium whitespace-nowrap',
        tone === 'cta' && 'border-transparent',
        tone === 'tag' && 'uppercase'
      )}
      style={{
        fontSize: size,
        padding: `${size * 0.5}px ${size * 1.05}px`,
        letterSpacing: tone === 'tag' ? '0.08em' : undefined,
        borderColor:
          tone === 'stat'
            ? social.blue
            : tone === 'cta'
              ? social.blue
              : 'rgb(241 241 254 / 0.35)',
        color:
          tone === 'cta'
            ? social.bg
            : tone === 'stat'
              ? social.blue
              : social.text,
        background: tone === 'cta' ? social.blue : 'transparent',
      }}
    >
      {children}
    </span>
  )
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
      className="absolute bottom-0 z-10 overflow-hidden rounded-t-[24px] border border-b-0"
      style={{
        width,
        height,
        right: 48,
        borderColor: social.blue,
        background: '#21242c',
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
          className="font-console-mono flex size-full flex-col items-center justify-end gap-3 pb-10 text-[16px] uppercase"
          style={{ color: social.muted, letterSpacing: '0.08em' }}
        >
          <svg
            viewBox="0 0 120 140"
            width={width * 0.62}
            aria-hidden="true"
            fill="#383d47"
          >
            <circle
              cx="60"
              cy="44"
              r="30"
            />
            <path d="M8 140c0-34 23-58 52-58s52 24 52 58z" />
          </svg>
          Speaker photo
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
        'flex justify-center self-center text-[16px]',
        row ? 'flex-row items-center gap-20' : 'flex-col gap-[0.35em]'
      )}
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col"
        >
          <span
            className="font-console-mono leading-none font-medium"
            style={{ fontSize: size, color: social.blue }}
          >
            {stat.value}
          </span>
          <span
            className="mt-2 text-[22px]"
            style={{ color: social.text }}
          >
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  )
}

/**
 * Social card at its exact pixel size: header strip (Plural logo and tag
 * pill), a bordered main panel (kicker and mono headline, plus a visual) and
 * a bottom row of stat pills and a solid call to action.
 */
export function SocialCard({
  format,
  tag,
  kicker,
  headline,
  visual,
  pills = [],
  cta,
  speaker,
}: SocialCardProps) {
  const { width, height } = socialFormats[format]
  const l = layouts[format]
  const hasBottom = pills.length > 0 || !!cta

  return (
    <div
      className="font-console relative flex flex-col overflow-hidden"
      style={{
        width,
        height,
        padding: l.pad,
        gap: l.gap,
        background: social.bg,
        color: social.text,
      }}
    >
      <Backdrop />

      <header className="relative flex items-center justify-between">
        <span className="flex items-center gap-3 text-[26px] font-semibold tracking-tight">
          <PluralMark
            size={30}
            className="fill-[#f1f1fe]"
          />
          Plural
        </span>
        {tag && (
          <Pill
            tone="tag"
            size={15}
          >
            {tag}
          </Pill>
        )}
      </header>

      <main
        className={cn(
          'relative isolate flex min-h-0 flex-1 overflow-hidden rounded-[16px] border',
          l.stacked ? 'flex-col' : 'flex-row'
        )}
        style={{ borderColor: social.line }}
      >
        <div
          className={cn(
            'flex shrink-0 flex-col justify-center',
            l.stacked ? 'w-full' : visual ? 'w-[50%]' : 'w-full'
          )}
          style={{ padding: l.pad * 0.8, gap: l.kicker }}
        >
          <span
            className="font-console-mono font-medium uppercase"
            style={{
              fontSize: l.kicker,
              color: social.blue,
              letterSpacing: '0.1em',
            }}
          >
            {kicker}
          </span>
          <h1
            className="font-console-mono m-0 font-medium text-balance"
            style={{
              fontSize: l.headline,
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
            }}
          >
            {headline}
          </h1>
        </div>
        {visual && (
          <div
            className={cn(
              'relative flex min-h-0 min-w-0 flex-1 overflow-hidden',
              l.stacked ? 'justify-center border-t' : 'border-l'
            )}
            style={{
              borderColor: social.line,
              paddingTop: l.pad * 0.8,
              paddingLeft: l.pad * 0.8,
            }}
          >
            {visual}
          </div>
        )}
      </main>

      {hasBottom && (
        <footer className="relative flex items-center gap-3">
          {pills.map((pill) => (
            <Pill
              key={pill.label}
              tone={pill.tone ?? 'plain'}
              size={format === 'square' ? 20 : 18}
            >
              {pill.label}
            </Pill>
          ))}
          {cta && (
            <span className="ml-auto">
              <Pill
                tone="cta"
                size={format === 'square' ? 20 : 18}
              >
                {cta} →
              </Pill>
            </span>
          )}
        </footer>
      )}

      {speaker && (
        <SpeakerSlot
          speaker={speaker}
          width={300}
          height={height * 0.56}
        />
      )}
    </div>
  )
}
