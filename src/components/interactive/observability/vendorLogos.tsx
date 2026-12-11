import { SiDatadog } from 'react-icons/si'

import { LokiLogo } from '@/components/product/integrationLogos'

/** The Plural mark from the site logo, in console purple. */
export function PluralMark({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 7 64 64.5"
      width={size}
      height={size}
      fill="#747AF6"
      aria-hidden="true"
      className="shrink-0"
    >
      <path d="M31.82 51.34a12.04 12.04 0 1 0 0-24.07 12.04 12.04 0 0 0 0 24.07Z" />
      <path d="M20.06 71.31v-9.87h31.85c1.12 0 2.03-.92 2.03-2.05V7.31H64v59.92c0 4.08-4.3 4.08-4.3 4.08H20.06Z" />
      <path d="M43.94 7.31v9.87H12.09c-1.12 0-2.03.92-2.03 2.05v52.08H0V11.39c0-4.08 4.3-4.08 4.3-4.08h39.64Z" />
    </svg>
  )
}

/**
 * The logo for a vendor named in a comparison: Plural, Loki (console design
 * system) or Datadog (Simple Icons, in its brand purple).
 */
export function VendorLogo({
  name,
  size = 16,
}: {
  name: string
  size?: number
}) {
  if (/plural/i.test(name)) return <PluralMark size={size} />
  if (/loki/i.test(name)) return <LokiLogo size={size} />
  if (/datadog/i.test(name))
    return (
      <SiDatadog
        size={size}
        color="#632CA6"
        aria-hidden="true"
        className="shrink-0"
      />
    )
  return null
}
