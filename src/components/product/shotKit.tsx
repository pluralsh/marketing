'use client'

import { motion } from 'motion/react'

import { cn } from '@/utils/cn'

import { CONTOUR_GROUP, CONTOUR_PATHS } from './contourPaths'

/*
 * Product-shot kit: the shared stage, cards, chips and theme tokens behind
 * every marketing product image. See docs/product-shots.md before adding a
 * new shot.
 */

/**
 * One radius scale, nested: cards 10px, things inside cards 6px, chips 4px.
 */
export const radius = {
  card: 'rounded-[10px]',
  inner: 'rounded-[6px]',
  chip: 'rounded-[4px]',
}

export const ui = {
  card: 'bg-(--s-card) border-(--s-line) text-(--s-text)',
  fill: 'bg-(--s-fill)',
  fillTwo: 'bg-(--s-fill2)',
  line: 'border-(--s-line)',
  light: 'text-(--s-light)',
  xlight: 'text-(--s-muted)',
}

/** Agent cards get a console-purple outline. */
export const agentFrame = 'border-[#747AF6]'

/**
 * Dark and light shot themes, after the console design system and the
 * product-shot tokens in pluralsh/console#4566. Set on the stage as CSS
 * variables so every snippet inside follows it.
 */
export const shotThemes = {
  dark: {
    '--s-stage': '#111216',
    '--s-stage-line': 'transparent',
    '--s-contour': '#2A2E37',
    '--s-card': '#1F2026',
    '--s-fill': '#25272D',
    '--s-fill2': '#2A2C33',
    '--s-well': '#0E1015',
    '--s-line': 'rgb(255 255 255 / 0.09)',
    '--s-line-strong': '#454954',
    '--s-text': '#EBEFF0',
    '--s-light': '#C5C9D2',
    '--s-muted': '#A1A5B0',
    '--s-faint': '#747B8B',
    '--s-glow': '0 0 34px rgb(98 92 255 / 0.28), 0 18px 50px rgb(0 0 0 / 0.35)',
    '--s-success': '#99F5D5',
    '--s-success-bg': 'rgba(23, 232, 160, 0.08)',
    '--s-success-line': '#0F996A',
    '--s-danger': '#F599A8',
    '--s-danger-bg': 'rgba(233, 83, 116, 0.1)',
    '--s-danger-line': '#8B0E23',
    '--s-warning': '#FFF9C2',
    '--s-warning-bg': 'rgba(255, 207, 51, 0.06)',
    '--s-warning-line': '#A86D00',
    '--s-info': '#99DAFF',
    '--s-info-bg': 'rgba(102, 199, 255, 0.06)',
    '--s-info-line': '#006199',
    '--s-action': '#B2B5FA',
    '--s-action-bg': 'rgba(116, 122, 246, 0.14)',
    '--s-action-line': 'rgba(116, 122, 246, 0.45)',
    '--s-action-hover': 'rgba(116, 122, 246, 0.22)',
  },
  light: {
    '--s-stage': '#F1F2F6',
    '--s-stage-line': 'rgb(28 36 72 / 0.1)',
    '--s-contour': '#DCDFE6',
    '--s-card': '#FFFFFF',
    '--s-fill': '#F6F7FA',
    '--s-fill2': '#ECEEF3',
    '--s-well': '#F6F7FA',
    '--s-line': 'rgb(28 36 72 / 0.1)',
    '--s-line-strong': '#C5C9D2',
    '--s-text': '#1F232C',
    '--s-light': '#3B4150',
    '--s-muted': '#5D6373',
    '--s-faint': '#8A90A0',
    '--s-glow':
      '0 0 34px rgb(98 92 255 / 0.16), 0 18px 46px rgb(28 36 72 / 0.12)',
    '--s-success': '#0B7A54',
    '--s-success-bg': 'rgba(23, 232, 160, 0.12)',
    '--s-success-line': '#3CECAF',
    '--s-danger': '#B01434',
    '--s-danger-bg': 'rgba(233, 83, 116, 0.1)',
    '--s-danger-line': '#F599A8',
    '--s-warning': '#8A5A00',
    '--s-warning-bg': 'rgba(255, 207, 51, 0.14)',
    '--s-warning-line': '#FFCF33',
    '--s-info': '#00629C',
    '--s-info-bg': 'rgba(102, 199, 255, 0.12)',
    '--s-info-line': '#66C7FF',
    '--s-action': '#3A40C9',
    '--s-action-bg': 'rgba(74, 81, 242, 0.08)',
    '--s-action-line': 'rgba(74, 81, 242, 0.3)',
    '--s-action-hover': 'rgba(74, 81, 242, 0.14)',
  },
} as const

export type ShotTheme = keyof typeof shotThemes

/**
 * Fake UI buttons are quiet: a purple tint with a thin border, never a solid
 * fill, so they read as part of the image and leave solid purple to the
 * site's real buttons.
 */
export const actionButton =
  'border border-(--s-action-line) bg-(--s-action-bg) text-(--s-action) hover:bg-(--s-action-hover)'

/** Done state for a fake button: the success chip colors. */
export const doneButton =
  'border border-(--s-success-line) bg-(--s-success-bg) text-(--s-success)'

export const chipTones = {
  neutral: 'bg-(--s-fill2) border-(--s-line-strong) text-(--s-text)',
  success: 'bg-(--s-success-bg) border-(--s-success-line) text-(--s-success)',
  danger: 'bg-(--s-danger-bg) border-(--s-danger-line) text-(--s-danger)',
  warning: 'bg-(--s-warning-bg) border-(--s-warning-line) text-(--s-warning)',
  info: 'bg-(--s-info-bg) border-(--s-info-line) text-(--s-info)',
}

export function Chip({
  tone = 'neutral',
  className,
  children,
}: React.PropsWithChildren<{
  tone?: keyof typeof chipTones
  className?: string
}>) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 border px-2 py-px text-[11px] font-semibold whitespace-nowrap transition-colors duration-300',
        radius.chip,
        chipTones[tone],
        className
      )}
    >
      {children}
    </span>
  )
}

export function Spinner() {
  return (
    <span className="inline-block size-2.5 animate-spin rounded-full border-[1.5px] border-(--s-line-strong) border-t-[#747AF6]" />
  )
}

/**
 * Product-shot stage (pluralsh/console#4566): near-black stage with contour
 * lines and the glowing snippet cards floating over it. Floating snippets
 * get no console window behind them, so nothing competes with the cards.
 */
export function SnippetStage({
  stageRef,
  theme = 'dark',
  className,
  children,
}: React.PropsWithChildren<{
  stageRef?: React.Ref<HTMLDivElement>
  theme?: ShotTheme
  className?: string
}>) {
  return (
    <div
      ref={stageRef}
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className={cn(
        'font-console relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) px-[clamp(16px,6vw,64px)] py-[clamp(36px,7vw,64px)] text-(--s-text)',
        className
      )}
    >
      <Contours />
      <div className="relative w-full max-w-[460px]">{children}</div>
    </div>
  )
}

export function Contours() {
  const w = 800
  const h = 608
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <g
        fill="none"
        stroke="var(--s-contour)"
        strokeWidth={CONTOUR_GROUP.strokeWidth}
        transform={`scale(${w / CONTOUR_GROUP.frameWidth}) translate(${CONTOUR_GROUP.x} ${CONTOUR_GROUP.y})`}
      >
        {CONTOUR_PATHS.map((d) => (
          <path
            key={d}
            d={d}
          />
        ))}
      </g>
    </svg>
  )
}

export function Card({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  return (
    <div
      className={cn(
        'overflow-hidden border text-[13px] shadow-(--s-glow)',
        radius.card,
        ui.card,
        className
      )}
    >
      {children}
    </div>
  )
}

/**
 * The viewer's pointer: the console-shot arrow in blue-300 (#66C7FF), so it
 * reads on dark stages and stays apart from purple buttons. Its label is a
 * console chip (info tone, 4px radius), not a collaboration-tool pill.
 */
export function Cursor({
  label = 'You',
  at,
  pressed,
}: {
  label?: string
  at: { left: string; top: string }
  pressed?: boolean
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={{ ...at, scale: pressed ? 0.9 : 1 }}
      transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      className="pointer-events-none absolute z-20 flex items-start gap-1 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]"
    >
      <svg
        width="16"
        height="24"
        viewBox="0 0 20 30"
      >
        <path
          d="M2 2 L2 24 L8 18.5 L12 27.5 L15.5 26 L11.6 17.2 L19 17 Z"
          fill="#66C7FF"
          stroke="#0E1015"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </svg>
      <span
        className={cn(
          'mt-4 border px-1.5 py-px text-[11px] font-semibold',
          radius.chip,
          'border-[#66C7FF] bg-[#0E1015] text-[#99DAFF]'
        )}
      >
        {label}
      </span>
    </motion.div>
  )
}

export function Connector() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto h-5 w-px bg-(--s-line-strong)"
    />
  )
}

/** Small check mark for completed rows. */
export function Check({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn('size-3.5 shrink-0 text-(--s-success)', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12l5 5 9-10" />
    </svg>
  )
}

/**
 * Plural as an actor: the logo mark in a glowing purple tile. Use it only
 * where Plural (an agent) did something, such as an agent's card, the
 * author of a PR or a job; keep standard icons for types of things.
 */
export function AgentAvatar({
  size = 24,
  className,
}: {
  size?: number
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.28),
      }}
      className={cn(
        'inline-flex shrink-0 items-center justify-center bg-[linear-gradient(135deg,#8A8FF8,#5D63F4)] shadow-[0_0_12px_rgba(116,122,246,0.45),inset_0_0_0_1px_rgba(255,255,255,0.18)]',
        className
      )}
    >
      <svg
        viewBox="0 7 64 65"
        width={Math.round(size * 0.56)}
        height={Math.round(size * 0.56)}
        fill="#fff"
      >
        <path d="M31.8223 51.3445C38.469 51.3445 43.8573 45.9562 43.8573 39.3095C43.8573 32.6627 38.469 27.2744 31.8223 27.2744C25.1755 27.2744 19.7873 32.6627 19.7873 39.3095C19.7873 45.9562 25.1755 51.3445 31.8223 51.3445Z" />
        <path d="M20.0558 71.3084V61.4383H51.9101C53.0289 61.4383 53.9372 60.5203 53.9372 59.3894V7.31055H64.0001V67.2279C64.0001 71.3106 59.6971 71.3106 59.6971 71.3106H20.0558V71.3084Z" />
        <path d="M43.9422 7.31055V17.1807H12.09C10.9712 17.1807 10.0629 18.0987 10.0629 19.2295V71.3084H0V11.3932C0 7.31055 4.30297 7.31055 4.30297 7.31055H43.9422V7.31055Z" />
      </svg>
    </span>
  )
}
