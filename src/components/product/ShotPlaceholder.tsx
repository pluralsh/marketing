'use client'

import { cn } from '@/utils/cn'

import { type ShotTheme, SnippetStage, radius, ui } from './shotKit'

/**
 * Stand-in for a product shot that hasn't been designed yet. Shows the brief
 * for the shot on a real stage, so draft pages keep their rhythm and the
 * missing work is obvious. Replace before the page is linked anywhere.
 */
export function ShotPlaceholder({
  brief,
  theme = 'light',
  compact,
}: {
  brief: string
  theme?: ShotTheme
  /** For benefit cards and timeline panels. */
  compact?: boolean
}) {
  return (
    <div aria-hidden="true">
      <SnippetStage
        theme={theme}
        className={cn(
          compact &&
            'h-auto min-h-[230px] rounded-none border-0 border-b px-5 py-6'
        )}
      >
        <div
          className={cn(
            'flex flex-col gap-2 border border-dashed px-4 py-4',
            radius.card,
            ui.line
          )}
        >
          <span className="font-console-mono text-[11px] text-(--s-faint) uppercase">
            Shot to design
          </span>
          <span className={cn('text-[13px] leading-snug', ui.light)}>
            {brief}
          </span>
        </div>
      </SnippetStage>
    </div>
  )
}
