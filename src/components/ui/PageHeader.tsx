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
    <header className="border-b border-line">
      <div className="container-ff py-10 md:py-14">
        <Breadcrumbs items={crumbs} locale={locale} />
        <span className="accent-bar mb-5 mt-8" />
        <h1 className="max-w-4xl text-4xl md:text-5xl">{title}</h1>
        {intro && <p className="mt-4 max-w-3xl text-lg text-ink-2 md:text-xl">{intro}</p>}
        {meta && <div className="mt-4 text-sm text-ink-2">{meta}</div>}
        {children}
      </div>
    </header>
  )
}
