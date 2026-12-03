import type { MetadataRoute } from 'next'

import { localizeHref, type Locale } from '@/i18n/config'
import { getPayloadClient } from '@/infrastructure/payload'

export const revalidate = 3600

const base = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

/** Sitemap built from published CMS content, honouring noindex and the exclusion list in Site settings → SEO. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const payload = await getPayloadClient()
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
    if (settings.seo?.allowIndexing === false) return []
    const excluded = new Set((settings.seo?.excludeFromSitemap ?? []).map((e) => e.path))
    const locales: Locale[] = settings.englishEnabled ? ['ar', 'en'] : ['ar']
    const opts = { limit: 1000, depth: 0, overrideAccess: false } as const

    const [pages, families, articles] = await Promise.all([
      payload.find({ collection: 'pages', ...opts }),
      payload.find({ collection: 'product-families', ...opts }),
      payload.find({ collection: 'articles', ...opts }),
    ])

    const entries: { path: string; updatedAt: string; priority: number; noIndex?: boolean | null }[] = [
      ...pages.docs.map((p) => ({ path: p.slug === 'home' ? '/' : `/${p.slug}`, updatedAt: p.updatedAt, priority: p.slug === 'home' ? 1 : 0.7, noIndex: p.meta?.noIndex })),
      ...families.docs.map((f) => ({ path: `/products/${f.slug}`, updatedAt: f.updatedAt, priority: 0.8, noIndex: f.meta?.noIndex })),
      ...articles.docs.map((a) => ({ path: `/tips/${a.slug}`, updatedAt: a.updatedAt, priority: 0.6, noIndex: a.meta?.noIndex })),
    ]

    return entries
      .filter((e) => !e.noIndex && !excluded.has(e.path))
      .flatMap((e) =>
        locales.map((l) => ({
          url: `${base()}${localizeHref(e.path, l)}`,
          lastModified: e.updatedAt,
          priority: e.priority,
          alternates: settings.englishEnabled
            ? { languages: { ar: `${base()}${localizeHref(e.path, 'ar')}`, en: `${base()}${localizeHref(e.path, 'en')}` } }
            : undefined,
        })),
      )
  } catch {
    return [{ url: `${base()}/` }]
  }
}
