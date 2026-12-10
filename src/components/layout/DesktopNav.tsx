'use client'

import { NavigationMenu } from 'radix-ui'

import type { NavMenu } from '@/content/site'

import { Icon } from '@/components/ui/Icon'
import { SmartLink } from '@/components/ui/SmartLink'
import { navigation } from '@/content/site'
import { cn } from '@/utils/cn'

import { NavFeatureCard, NavMenuItem } from './NavMenuItem'

/** Console CaretDownIcon, remapped onto the site's 24×24 icon grid. */
const CARET_DOWN = 'M6 9l6 6 6-6'

const triggerClass =
  'text-ink hover:bg-surface-hover data-[state=open]:bg-surface-hover inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xs px-3 text-[15px] no-underline'

const panelClass =
  'border-line-strong bg-surface shadow-menu absolute top-full z-(--z-popover) overflow-hidden rounded-sm border'

function MegaMenu({ menu }: { menu: Extract<NavMenu, { columns: unknown }> }) {
  // Four columns sit side by side on wide screens and stack 2×2 below xl.
  const fourUp = menu.columns.length === 4
  // A wide column takes two of four tracks and splits its items in two.
  const isWide = (column: (typeof menu.columns)[number]) =>
    'wide' in column && !!column.wide
  const hasWide = menu.columns.some(isWide)
  const columns = (
    <div
      className={cn(
        hasWide
          ? 'grid grid-cols-4'
          : fourUp
            ? 'grid grid-cols-2 xl:grid-cols-4'
            : 'flex flex-wrap'
      )}
    >
      {menu.columns.map((column, i) => (
        <div
          key={column.heading}
          className={cn(
            'border-line min-w-0 px-2 pt-5 pb-3',
            hasWide
              ? [
                  isWide(column) && 'col-span-2',
                  i < menu.columns.length - 1 && 'border-r',
                ]
              : fourUp
                ? [
                    i % 2 === 0 && 'border-r',
                    i === 1 && 'xl:border-r',
                    i >= 2 && 'border-t xl:border-t-0',
                  ]
                : ['flex-1 basis-90', i < menu.columns.length - 1 && 'border-r']
          )}
        >
          <p className="text-label mb-2 ml-3">{column.heading}</p>
          <div className={cn(isWide(column) && 'grid grid-cols-2')}>
            {column.items.map((item) =>
              item.comingSoon ? (
                <NavMenuItem
                  key={item.title}
                  item={item}
                  tile={menu.kind === 'product'}
                />
              ) : (
                <NavigationMenu.Link
                  key={item.title}
                  asChild
                >
                  <NavMenuItem
                    item={item}
                    tile={menu.kind === 'product'}
                  />
                </NavigationMenu.Link>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  )
  const feature = (
    <NavigationMenu.Link asChild>
      <NavFeatureCard {...menu.feature} />
    </NavigationMenu.Link>
  )

  return (
    // Anchored to the header row, whose bottom padding already separates it from the trigger.
    <NavigationMenu.Content className={cn(panelClass, 'inset-x-3 -mt-2.5 p-4')}>
      {/* Product leads with its capabilities; Solutions leads with the overview. */}
      {menu.kind === 'product' ? (
        <>
          {columns}
          <div className="mt-2">{feature}</div>
        </>
      ) : (
        <>
          {feature}
          {columns}
        </>
      )}
    </NavigationMenu.Content>
  )
}

export function DesktopNav() {
  return (
    <NavigationMenu.Root
      aria-label="Primary"
      // Mega menus are positioned against the header, not their trigger, so
      // undo the relative positioning Radix puts on the list wrapper.
      className="[&>div]:static!"
    >
      <NavigationMenu.List className="flex items-center gap-1">
        {navigation.map((menu) => {
          if (menu.kind === 'link') {
            return (
              <NavigationMenu.Item key={menu.label}>
                <NavigationMenu.Link asChild>
                  <SmartLink
                    href={menu.href}
                    className={triggerClass}
                  >
                    {menu.label}
                  </SmartLink>
                </NavigationMenu.Link>
              </NavigationMenu.Item>
            )
          }

          const trigger = (
            <NavigationMenu.Trigger className={cn(triggerClass, 'group')}>
              {menu.label}
              <Icon
                path={CARET_DOWN}
                size={16}
                className="text-muted transition-transform group-data-[state=open]:rotate-180"
              />
            </NavigationMenu.Trigger>
          )

          if (menu.kind === 'list') {
            return (
              <NavigationMenu.Item
                key={menu.label}
                className="relative"
              >
                {trigger}
                <NavigationMenu.Content
                  className={cn(panelClass, 'left-0 mt-2 w-105 p-3')}
                >
                  {menu.items.map((item) => (
                    <NavigationMenu.Link
                      key={item.title}
                      asChild
                    >
                      <NavMenuItem item={item} />
                    </NavigationMenu.Link>
                  ))}
                </NavigationMenu.Content>
              </NavigationMenu.Item>
            )
          }

          return (
            <NavigationMenu.Item key={menu.label}>
              {trigger}
              <MegaMenu menu={menu} />
            </NavigationMenu.Item>
          )
        })}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  )
}
