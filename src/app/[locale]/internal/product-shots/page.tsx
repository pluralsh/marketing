import type { Metadata } from 'next'

import { ProductShotGallery } from '@/components/product/ProductShotGallery'
import { pageMetadata } from '@/utils/metadata'

export const metadata: Metadata = pageMetadata('/internal/product-shots', {
  title: 'Product shots | Plural',
  description: 'Internal gallery of product shots for image exports.',
  noindex: true,
})

/**
 * Internal gallery: every product shot on its own, in both themes, with
 * stable ids for `npm run export:product-shots`. `?static=1` shows each shot's
 * finished state with no animation. Not linked anywhere and not in the
 * sitemap.
 */
export default async function ProductShotsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { static: staticParam } = await searchParams

  return <ProductShotGallery isStatic={staticParam === '1'} />
}
