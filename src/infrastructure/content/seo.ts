import 'server-only'

import type { Metadata } from 'next'

import { localizeHref, locales, type Locale } from '@/i18n/config'
import type { Media, SiteSetting } from '@/payload-types'

import { getSettings } from './queries'

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

type DocMeta = {
  title?: string | null
  description?: string | null
  image?: number | Media | null
  canonical?: string | null
  noIndex?: boolean | null
}

const mediaUrl = (m: number | Media | null | undefined, size: 'og' | null = 'og') => {
  if (!m || typeof m !== 'object') return null
  const url = (size && m.sizes?.[size]?.url) || m.url
  if (!url) return null
  return url.startsWith('http') ? url : `${siteUrl()}${url}`
}

/** hreflang alternates for a locale-neutral path. */
export function alternatesFor(path: string, locale: Locale, settings: SiteSetting) {
  const languages: Record<string, string> = {}
  for (const l of locales) {
    if (l === 'en' && !settings.englishEnabled) continue
    languages[l] = `${siteUrl()}${localizeHref(path, l)}`
  }
  if (Object.keys(languages).length > 1) languages['x-default'] = `${siteUrl()}${localizeHref(path, 'ar')}`
  return { canonical: `${siteUrl()}${localizeHref(path, locale)}`, languages }
}

/**
 * Builds page metadata. Precedence: the document's SEO tab → its own
 * title/summary → site-wide SEO defaults (Site settings → SEO).
 */
export async function buildMetadata(opts: {
  locale: Locale
  path: string
  fallbackTitle?: string | null
  fallbackDescription?: string | null
  meta?: DocMeta | null
  type?: 'website' | 'article'
}): Promise<Metadata> {
  const settings = await getSettings(opts.locale)
  const seo = settings.seo ?? {}
  const title = opts.meta?.title || opts.fallbackTitle || seo.defaultTitle || settings.siteName
  const description = opts.meta?.description || opts.fallbackDescription || seo.defaultDescription || undefined
  const image = mediaUrl(opts.meta?.image) ?? mediaUrl(seo.ogImage)
  const alternates = alternatesFor(opts.path, opts.locale, settings)
  if (opts.meta?.canonical) alternates.canonical = opts.meta.canonical
  const index = seo.allowIndexing !== false && !opts.meta?.noIndex

  return {
    title: opts.path === '/' && !opts.meta?.title ? { absolute: title } : title,
    description,
    alternates,
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: opts.type ?? 'website',
      siteName: settings.siteName,
      title,
      description,
      url: alternates.canonical,
      locale: opts.locale === 'ar' ? 'ar_YE' : 'en_US',
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      images: image ? [image] : undefined,
      site: seo.twitterHandle || undefined,
    },
  }
}
