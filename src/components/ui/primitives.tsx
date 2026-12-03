import Link from 'next/link'
import type { ReactNode } from 'react'

import type { BrandIconName } from '@/cms/shared'
import { safeHref } from '@/domain/urls'
import { isExternal, localizeHref, type Locale } from '@/i18n/config'

/** Locale-aware link: CMS stores neutral paths (`/products`), we add `/en` when needed. */
export function SmartLink({
  href,
  locale,
  className,
  children,
  ...rest
}: {
  href: string
  locale: Locale
  className?: string
  children: ReactNode
  'aria-label'?: string
}) {
  href = safeHref(href)
  if (isExternal(href) || /^(mailto:|tel:)/.test(href)) {
    return (
      <a href={href} className={className} target={isExternal(href) ? '_blank' : undefined} rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={localizeHref(href, locale)} className={className} {...rest}>
      {children}
    </Link>
  )
}

/** Brand icon with automatic dark-mode variant. Decorative by default. */
export function BrandIcon({ name, size = 24, className = '' }: { name?: BrandIconName | string | null; size?: number; className?: string }) {
  if (!name) return null
  return (
    <span className={`inline-flex shrink-0 ${className}`} aria-hidden="true">
      <img src={`/icons/${name}.svg`} alt="" width={size} height={size} className="icon-light" loading="lazy" />
      <img src={`/icons/${name}-dark.svg`} alt="" width={size} height={size} className="icon-dark" loading="lazy" />
    </span>
  )
}

export function SectionHeading({
  heading,
  intro,
  action,
  as: Tag = 'h2',
  id,
}: {
  heading?: string | null
  intro?: string | null
  action?: ReactNode
  as?: 'h1' | 'h2'
  id?: string
}) {
  if (!heading && !intro) return null
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4 md:mb-14">
      <div className="max-w-2xl">
        <span className="accent-bar mb-5" />
        {heading && (
          <Tag id={id} className={Tag === 'h1' ? 'text-[clamp(2.25rem,6vw,3.75rem)]' : 'text-[clamp(1.75rem,4.5vw,2.75rem)] leading-[1.15]'}>
            {heading}
          </Tag>
        )}
        {intro && <p className="mt-4 text-base leading-relaxed text-ink-2 md:text-lg">{intro}</p>}
      </div>
      {action}
    </div>
  )
}

export function Section({ children, tone = 'plain', className = '', id }: { children: ReactNode; tone?: 'plain' | 'surface'; className?: string; id?: string }) {
  return (
    <section id={id} className={`py-16 md:py-28 ${tone === 'surface' ? 'bg-surface' : ''} ${className}`}>
      <div className="container-ff">{children}</div>
    </section>
  )
}

export function JsonLd({ data }: { data: unknown }) {
  // `<` is escaped so CMS text can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}

export function ChevronIcon({ className = '' }: { className?: string }) {
  // Points "forward" in reading direction; flipped for RTL.
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" className={`rtl:-scale-x-100 ${className}`} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M9 6l6 6-6 6" />
    </svg>
  )
}
