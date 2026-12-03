import Link from 'next/link'
import type { ReactNode } from 'react'

import { localizeHref, type Locale } from '@/i18n/config'
import { siteUrl } from '@/infrastructure/content/seo'

import { ChevronIcon, JsonLd } from './primitives'

export type Crumb = { label: string; href?: string }

export function Breadcrumbs({ items, locale }: { items: Crumb[]; locale: Locale }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      item: c.href ? `${siteUrl()}${localizeHref(c.href, locale)}` : undefined,
    })),
  }
  return (
    <nav aria-label="breadcrumb" data-no-print>
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-2">
        {items.map((c, i) => (
          <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
            {i > 0 && <ChevronIcon className="h-3.5 w-3.5" />}
            {c.href && i < items.length - 1 ? (
              <Link href={localizeHref(c.href, locale)} className="hover:text-teal">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={jsonLd} />
    </nav>
  )
}

export function PageHeader({
  title,
  intro,
  crumbs,
  locale,
  meta,
  children,
}: {
  title: string
  intro?: string | null
  crumbs: Crumb[]
  locale: Locale
  meta?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="relative isolate overflow-hidden border-b border-line/60 bg-surface">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 end-[-10%] -z-10 h-72 w-72 rounded-full bg-teal/20 blur-3xl md:h-96 md:w-96" />
      <div className="container-ff py-12 md:py-20">
        <Breadcrumbs items={crumbs} locale={locale} />
        <span className="accent-bar mb-5 mt-8" />
        <h1 className="max-w-4xl text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.1]">{title}</h1>
        {intro && <p className="mt-5 max-w-3xl text-base leading-relaxed text-ink-2 md:text-xl">{intro}</p>}
        {meta && <div className="mt-4 text-sm text-ink-2">{meta}</div>}
        {children}
      </div>
    </header>
  )
}
