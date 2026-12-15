'use client'

import { Logo } from '@/components/ui/Logo'
import { cn } from '@/utils/cn'

import { PrOpenIcon } from './consoleIcons'
import {
  actionButton,
  AgentAvatar,
  agentFrame,
  Card,
  Chip,
  Connector,
  Contours,
  Cursor,
  radius,
  shotThemes,
  ui,
} from './shotKit'

/**
 * Default link preview for plural.sh (1200×630), in the product-shot style:
 * the dark contour stage with an alert → agent → PR flow floating on it. The
 * flow is a shorter `PrApprovalSnippet`, scaled up because chat apps show
 * previews at about half size.
 */
export function LinkPreviewCard() {
  return (
    <div
      data-theme="dark"
      style={shotThemes.dark as React.CSSProperties}
      className="font-console relative h-[630px] w-[1200px] overflow-hidden bg-(--s-stage) text-(--s-text)"
    >
      <Contours />
      <div className="relative flex h-full items-center gap-14 px-16">
        <div className="flex h-full w-[490px] shrink-0 flex-col justify-between py-16">
          <Logo className="h-[58px] w-auto self-start text-white [&_.fill-logo-mark]:fill-white" />
          <p className="m-0 font-serif text-[76px] leading-[1.02] tracking-[-0.025em] text-white">
            Infra agents grounded in{' '}
            <em className="text-[#9ea3ff]">production</em>
          </p>
        </div>
        <div
          className="relative w-[340px] shrink-0"
          style={{ zoom: 1.55 }}
        >
          <Card>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <span className="font-semibold">Flow 500s</span>
              <span className={ui.xlight}>demo-prod</span>
              <Chip
                tone="danger"
                className="ml-auto"
              >
                Firing
              </Chip>
            </div>
          </Card>
          <Connector />
          <Card className={agentFrame}>
            <div className="flex items-center gap-2.5 px-4 py-3">
              <AgentAvatar size={20} />
              <span className="font-semibold">demo-workbench</span>
              <Chip
                tone="success"
                className="ml-auto"
              >
                Done in 9m
              </Chip>
            </div>
          </Card>
          <Connector />
          <Card>
            <div
              className={cn(
                'flex items-start gap-3 border-b px-4 py-3.5',
                ui.line
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex size-7 shrink-0 items-center justify-center',
                  radius.inner,
                  ui.fillTwo
                )}
              >
                <PrOpenIcon size={14} />
              </span>
              <p className="m-0 min-w-0 flex-1 leading-snug font-semibold">
                fix(flow-test): remove conditional exception
              </p>
              <Chip tone="success">Open</Chip>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span className={cn('text-[12px]', ui.xlight)}>
                Nothing merges without you
              </span>
              <span
                className={cn(
                  'inline-flex min-h-8 items-center px-3 text-[12px] font-semibold',
                  radius.inner,
                  actionButton
                )}
              >
                Approve
              </span>
            </div>
          </Card>
          <Cursor
            at={{ left: 'calc(100% - 46px)', top: 'calc(100% - 20px)' }}
          />
        </div>
      </div>
    </div>
  )
}
