import type { NavItem } from '@/content/site'

import { Icon } from '@/components/ui/Icon'
import { SmartLink, type SmartLinkProps } from '@/components/ui/SmartLink'
import { cn } from '@/utils/cn'

// Extra anchor props and the ref come from Radix `NavigationMenu.Link asChild`
// and must reach the anchor for menu keyboard navigation and close-on-select.
type NavMenuItemProps = Omit<SmartLinkProps, 'href' | 'children'> & {
  item: NavItem
  /** Draw the icon on a tinted tile (product menu) or bare (solutions). */
  tile?: boolean
}

export function NavMenuItem({
  item,
  tile,
  className,
  ...props
}: NavMenuItemProps) {
  const body = (
    <>
      {item.icon && (
        <span
          className={cn(
            'text-accent-ink flex size-9 shrink-0 items-center justify-center rounded-xs',
            !item.description && 'size-6',
            tile && 'bg-accent-tint',
            item.comingSoon && 'text-muted bg-surface-hover'
          )}
        >
          <Icon path={item.icon} />
        </span>
      )}
      <span className="flex flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
          {item.title}
          {item.comingSoon && (
            <span className="border-line-strong text-label rounded-xs border px-1.5 py-0.5 leading-none">
              Coming soon
            </span>
          )}
          {item.isNew && (
            <span className="border-accent/40 text-accent-ink bg-accent-tint text-label rounded-xs border px-1.5 py-0.5 leading-none">
              New
            </span>
          )}
        </span>
        {item.description && (
          <span className="text-muted text-sm">{item.description}</span>
        )}
      </span>
    </>
  )

  // No page yet: show it greyed out, not as a link.
  if (item.comingSoon) {
    return (
      <div
        aria-disabled="true"
        className={cn(
          'text-muted flex cursor-default items-start gap-3.5 rounded-xs p-3 opacity-60',
          !item.description && 'items-center py-2',
          className
        )}
      >
        {body}
      </div>
    )
  }

  return (
    <SmartLink
      {...props}
      href={item.href}
      className={cn(
        'text-ink hover:bg-surface-hover flex items-start gap-3.5 rounded-xs p-3 no-underline',
        // A name on its own: one compact line, icon centered on it.
        !item.description && 'items-center py-2',
        className
      )}
    >
      {body}
    </SmartLink>
  )
}

type NavFeatureCardProps = Omit<SmartLinkProps, 'title' | 'children'> & {
  title: string
  description: string
}

/** Dotted call-out card that links to a section overview page. */
export function NavFeatureCard({
  title,
  description,
  className,
  ...props
}: NavFeatureCardProps) {
  return (
    <SmartLink
      {...props}
      className={cn(
        'border-line bg-canvas text-ink group flex flex-wrap items-center justify-between gap-4 rounded-sm border px-5 py-4.5 no-underline',
        'bg-[radial-gradient(var(--line-strong)_1px,transparent_1px)] bg-size-[12px_12px]',
        className
      )}
    >
      <span className="flex flex-col gap-1">
        <span className="font-serif text-2xl">{title}</span>
        <span className="text-muted text-sm">{description}</span>
      </span>
      <span
        aria-hidden="true"
        className="border-line-strong bg-surface group-hover:border-accent group-hover:text-accent-ink flex size-10 items-center justify-center rounded-xs border transition-colors"
      >
        <Icon path="M5 12h14 M13 6l6 6-6 6" />
      </span>
    </SmartLink>
  )
}
