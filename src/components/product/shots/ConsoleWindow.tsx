'use client'

import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { useInView, useReducedMotion } from 'motion/react'

import { cn } from '@/utils/cn'

import {
  AiSparkleOutlineIcon,
  CatalogIcon,
  FlowIcon,
  GitPullIcon,
  KubernetesAltIcon,
  StackIcon,
  WarningShieldIcon,
  WorkbenchIcon,
} from '../consoleIcons'
import {
  Contours,
  Cursor,
  radius,
  type ShotTheme,
  shotThemes,
  ui,
} from '../shotKit'

/*
 * A full console window for hero shots: the stage, the console's icon rail
 * and breadcrumb, and a scripted demo that plays until the visitor touches it.
 * See "Full-frame interactive shots" in docs/product-shots.md.
 *
 * A hero builds its page body inside <ConsoleWindow> and drives it with
 * useConsoleDemo: give each step a `target` (a `data-demo` value inside the
 * window) for the cursor, `press` to show a click, and `apply` to change state.
 */

export type DemoStep<S> = {
  ms: number
  target?: string
  press?: boolean
  apply?: (s: S) => S
}

export function useConsoleDemo<S>(initial: S, script: DemoStep<S>[]) {
  const stageRef = useRef<HTMLDivElement>(null)
  const winRef = useRef<HTMLDivElement>(null)
  const inView = useInView(stageRef, { amount: 0.35 })
  const reduced = useReducedMotion()
  const [s, setS] = useState<S>(initial)
  const [pinned, setPinned] = useState(false)
  const [step, setStep] = useState(0)
  const [width, setWidth] = useState(1200)
  const [cursor, setCursor] = useState<{ left: string; top: string } | null>(
    null
  )
  const auto = !pinned && !reduced

  // Layout follows the window's own width, not the viewport's.
  useLayoutEffect(() => {
    const el = winRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    )
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Step through the script while on screen, then start over.
  useEffect(() => {
    if (!auto || !inView || script.length === 0) return
    const timer = setTimeout(() => {
      const next = step + 1
      if (next >= script.length) {
        setS(initial)
        setStep(0)
        return
      }
      const apply = script[next].apply
      if (apply) setS(apply)
      setStep(next)
    }, script[step].ms)
    return () => clearTimeout(timer)
    // `initial` and `script` are module constants in every caller.
  }, [auto, inView, step, initial, script])

  // Point the cursor at the current step's target.
  useLayoutEffect(() => {
    if (!auto) return
    const win = winRef.current
    const target = script[step]?.target
    const el = target && win?.querySelector(`[data-demo="${target}"]`)
    if (!win || !el) {
      setCursor(null)
      return
    }
    const w = win.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    setCursor({
      left: `${r.left - w.left + Math.min(r.width * 0.5, 48)}px`,
      top: `${r.top - w.top + r.height * 0.55}px`,
    })
  }, [auto, step, s, width, script])

  /** Any real input takes over from autoplay. */
  const act = (change: (s: S) => S) => {
    setPinned(true)
    setS(change)
  }

  return {
    s,
    setS,
    act,
    step,
    auto,
    width,
    stageRef,
    winRef,
    cursor: auto ? cursor : null,
    pressed: auto && !!script[step]?.press,
  }
}

export type ConsoleSection =
  | 'home'
  | 'workbenches'
  | 'cd'
  | 'stacks'
  | 'flows'
  | 'self-service'
  | 'kubernetes'
  | 'ai'
  | 'security'

export function ConsoleWindow({
  demo,
  theme = 'dark',
  label,
  section,
  crumbs,
  actions,
  height = 600,
  className,
  children,
}: {
  demo: Pick<
    ReturnType<typeof useConsoleDemo>,
    'stageRef' | 'winRef' | 'cursor' | 'pressed' | 'width'
  >
  theme?: ShotTheme
  /** Accessible name for the interactive window. */
  label: string
  /** Which rail item is active. */
  section: ConsoleSection
  /** Breadcrumb, root first. Narrow windows show the last two. */
  crumbs: string[]
  /** Right side of the top bar. */
  actions?: ReactNode
  height?: number
  className?: string
  children: ReactNode
}) {
  const rail = demo.width >= 640
  return (
    <div
      ref={demo.stageRef}
      data-theme={theme}
      style={shotThemes[theme] as React.CSSProperties}
      className={cn(
        'font-console relative overflow-hidden rounded-[16px] border border-(--s-stage-line) bg-(--s-stage) p-[clamp(10px,3vw,40px)] text-(--s-text)',
        className
      )}
    >
      <Contours />
      <div
        ref={demo.winRef}
        role="group"
        aria-label={label}
        style={{ height }}
        className={cn(
          'relative flex overflow-hidden border text-[13px] shadow-(--s-glow)',
          radius.card,
          ui.card
        )}
      >
        {rail && <Rail section={section} />}
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar
            crumbs={rail ? crumbs : crumbs.slice(-2)}
            actions={actions}
          />
          <div className="flex min-h-0 flex-1">{children}</div>
        </div>
        {demo.cursor && (
          <Cursor
            at={demo.cursor}
            pressed={demo.pressed}
          />
        )}
      </div>
    </div>
  )
}

function HomeIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 7 8 2.5 13.5 7v6.5h-4V10h-3v3.5h-4Z" />
    </svg>
  )
}

/** The console sidebar, in its order (Sidebar.tsx). */
const railItems: [ConsoleSection, (p: { size?: number }) => ReactNode][] = [
  ['home', HomeIcon],
  ['workbenches', WorkbenchIcon],
  ['cd', GitPullIcon],
  ['stacks', StackIcon],
  ['flows', FlowIcon],
  ['self-service', CatalogIcon],
  ['kubernetes', KubernetesAltIcon],
  ['ai', AiSparkleOutlineIcon],
  ['security', WarningShieldIcon],
]

function Rail({ section }: { section: ConsoleSection }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex w-12 shrink-0 flex-col items-center gap-1 border-r py-3',
        ui.line,
        ui.fill
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/brand/plural-app-logo.svg"
        alt=""
        width={18}
        height={18}
        className="mb-3"
      />
      {railItems.map(([id, Icon]) => (
        <span
          key={id}
          className={cn(
            'flex size-8 items-center justify-center',
            radius.inner,
            id === section ? cn(ui.fillTwo, 'text-(--s-text)') : ui.xlight
          )}
        >
          <Icon size={15} />
        </span>
      ))}
      <span
        className={cn(
          'mt-auto flex size-7 items-center justify-center border text-[10px] font-semibold',
          radius.inner,
          ui.line,
          ui.light
        )}
      >
        MK
      </span>
    </div>
  )
}

function TopBar({
  crumbs,
  actions,
}: {
  crumbs: string[]
  actions?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex h-10 shrink-0 items-center gap-2 border-b px-4 text-[12px]',
        ui.line
      )}
    >
      {crumbs.map((c, i) => (
        <span
          key={c}
          className="flex min-w-0 items-center gap-2"
        >
          {i > 0 && <span className={ui.xlight}>/</span>}
          <span
            className={cn(
              'truncate',
              i === crumbs.length - 1 ? 'text-(--s-text)' : ui.xlight
            )}
          >
            {c}
          </span>
        </span>
      ))}
      {actions && (
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </span>
      )}
    </div>
  )
}
