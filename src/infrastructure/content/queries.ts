import 'server-only'

import { draftMode } from 'next/headers'
import { cache } from 'react'
import type { GlobalSlug } from 'payload'

import type { SearchEntry } from '@/domain/search'
import { computeFacts, fillTokensDeep, type LiveFacts } from '@/domain/tokens'
import type { Locale } from '@/i18n/config'
import { mergeUi, uiDefaults, uiGlobalSlug, type UiStrings } from '@/i18n/ui-defaults'
import type {
  Article,
  Footer,
  Header,
  Location,
  Page,
  Product,
  ProductFamily,
  SiteSetting,
  Surface,
} from '@/payload-types'

import { getPayloadClient } from '../payload'

/**
 * Read-side queries for the public site. UI code never talks to Payload
 * directly: it calls these typed functions. All reads go through the Local
 * API *with* access control (`overrideAccess: false`), so the public site can
 * never see drafts, unpublished locations or leads by mistake.
 */

const isDraft = cache(async () => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
})

/** In draft mode, read as an editor would (drafts included); otherwise as an anonymous visitor. */
async function readArgs() {
  const draft = await isDraft()
  return { draft, overrideAccess: draft, fallbackLocale: 'ar' as const }
}

const getRawSettings = cache(async (locale: Locale): Promise<SiteSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', locale, depth: 1, overrideAccess: false, fallbackLocale: 'ar' })
})

/** Counts and dates computed from the database, for {tokens} in CMS text. */
export const getLiveFacts = cache(async (locale: Locale): Promise<LiveFacts> => {
  const payload = await getPayloadClient()
  const [settings, locations, families] = await Promise.all([
    getRawSettings(locale),
    payload.find({ collection: 'locations', limit: 500, depth: 0, select: { type: true }, overrideAccess: false }),
    payload.count({ collection: 'product-families', overrideAccess: false }),
  ])
  return computeFacts({
    locationTypes: locations.docs.map((l) => l.type),
    familyCount: families.totalDocs,
    foundedYear: settings.foundedYear,
  })
})

export const getSettings = cache(async (locale: Locale): Promise<SiteSetting> => {
  const [settings, facts] = await Promise.all([getRawSettings(locale), getLiveFacts(locale)])
  return fillTokensDeep(settings, facts)
})

export const getUi = cache(async (locale: Locale): Promise<UiStrings> => {
  const payload = await getPayloadClient()
  const groups = Object.keys(uiDefaults)
  const docs = await Promise.all(
    groups.map((g) =>
      payload
        .findGlobal({ slug: uiGlobalSlug(g) as GlobalSlug, locale, depth: 0, overrideAccess: false, fallbackLocale: 'ar' })
        .catch(() => null),
    ),
  )
  return mergeUi(locale, Object.fromEntries(groups.map((g, i) => [g, docs[i]])))
})

export const getHeader = cache(async (locale: Locale): Promise<Header> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'header', locale, depth: 0, overrideAccess: false, fallbackLocale: 'ar' })
})

export const getFooter = cache(async (locale: Locale): Promise<Footer> => {
  const payload = await getPayloadClient()
  const footer = await payload.findGlobal({ slug: 'footer', locale, depth: 0, overrideAccess: false, fallbackLocale: 'ar' })
  return fillTokensDeep(footer, await getLiveFacts(locale))
})

export const getPage = cache(async (slug: string, locale: Locale): Promise<Page | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
    ...(await readArgs()),
  })
  const page = res.docs[0]
  return page ? fillTokensDeep(page, await getLiveFacts(locale)) : null
})

export const getPageSlugs = async (): Promise<string[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'pages', limit: 200, depth: 0, select: { slug: true }, overrideAccess: false })
  return res.docs.map((d) => d.slug).filter((s): s is string => Boolean(s) && s !== 'home')
}

export const getFamilySlugs = async (): Promise<string[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'product-families', limit: 200, depth: 0, select: { slug: true }, overrideAccess: false })
  return res.docs.map((d) => d.slug)
}

export const getArticleSlugs = async (): Promise<string[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'articles', limit: 500, depth: 0, select: { slug: true }, overrideAccess: false })
  return res.docs.map((d) => d.slug)
}

export const getFamilies = cache(async (locale: Locale): Promise<ProductFamily[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'product-families', sort: 'order', limit: 100, depth: 1, locale, ...(await readArgs()) })
  const facts = await getLiveFacts(locale)
  return res.docs.map((d) => fillTokensDeep(d, facts))
})

export const getFamily = cache(async (slug: string, locale: Locale): Promise<ProductFamily | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'product-families',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
    locale,
    ...(await readArgs()),
  })
  return res.docs[0] ? fillTokensDeep(res.docs[0], await getLiveFacts(locale)) : null
})

export const getProducts = cache(async (familyId: number, locale: Locale): Promise<Product[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { and: [{ family: { equals: familyId } }, { active: { equals: true } }] },
    sort: 'order',
    limit: 200,
    depth: 1,
    locale,
    overrideAccess: false,
    fallbackLocale: 'ar',
  })
  return res.docs
})

export const getSurfaces = cache(async (locale: Locale): Promise<Surface[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'surfaces', sort: 'order', limit: 100, depth: 0, locale, overrideAccess: false, fallbackLocale: 'ar' })
  return res.docs
})

export const getLocations = cache(async (locale: Locale): Promise<Location[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'locations', sort: 'order', limit: 200, depth: 0, locale, overrideAccess: false, fallbackLocale: 'ar' })
  return res.docs
})

export const getArticles = cache(
  async (locale: Locale, opts: { limit?: number; audience?: 'public' | 'technicians' } = {}): Promise<Article[]> => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'articles',
      where: opts.audience ? { audience: { equals: opts.audience } } : undefined,
      sort: '-publishedAt',
      limit: opts.limit ?? 100,
      depth: 1,
      locale,
      ...(await readArgs()),
    })
    return res.docs
  },
)

export const getArticle = cache(async (slug: string, locale: Locale): Promise<Article | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'articles',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    locale,
    ...(await readArgs()),
  })
  return res.docs[0] ?? null
})

/** CMS-managed redirects (Settings → Redirects). */
export const findRedirect = cache(async (path: string): Promise<{ to: string; permanent: boolean } | null> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'redirects',
    where: { from: { equals: path } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  const r = res.docs[0]
  if (!r) return null
  let to: string | null = null
  if (r.to?.type === 'custom') to = r.to.url ?? null
  else if (r.to?.reference && typeof r.to.reference.value === 'object') {
    const { relationTo, value } = r.to.reference
    const slug = (value as { slug?: string }).slug
    to = relationTo === 'articles' ? `/tips/${slug}` : relationTo === 'product-families' ? `/products/${slug}` : slug === 'home' ? '/' : `/${slug}`
  }
  return to ? { to, permanent: r.type !== '302' } : null
})

/** Small search index for the Ctrl+K palette, built at render time. */
export const getSearchIndex = cache(async (locale: Locale): Promise<SearchEntry[]> => {
  const payload = await getPayloadClient()
  const common = { locale, overrideAccess: false, fallbackLocale: 'ar' as const, limit: 300, depth: 0 }
  const [families, products, articles, pages, locations] = await Promise.all([
    payload.find({ collection: 'product-families', ...common }),
    payload.find({ collection: 'products', where: { active: { equals: true } }, ...common, depth: 1 }),
    payload.find({ collection: 'articles', ...common }),
    payload.find({ collection: 'pages', ...common }),
    payload.find({ collection: 'locations', ...common }),
  ])
  const entries: SearchEntry[] = [
    ...families.docs.map((f) => ({ id: `f${f.id}`, title: f.name, href: `/products/${f.slug}`, group: 'family' as const, text: f.summary ?? '' })),
    ...products.docs.map((p) => ({
      id: `p${p.id}`,
      title: p.name,
      href: typeof p.family === 'object' && p.family ? `/products/${p.family.slug}` : '/products',
      group: 'product' as const,
      text: `${p.code ?? ''} ${p.description ?? ''}`,
    })),
    ...articles.docs.map((a) => ({ id: `a${a.id}`, title: a.title, href: `/tips/${a.slug}`, group: 'article' as const, text: a.excerpt ?? '' })),
    ...pages.docs
      .filter((p) => p.slug !== 'home')
      .map((p) => ({ id: `g${p.id}`, title: p.title, href: `/${p.slug}`, group: 'page' as const, text: p.intro ?? '' })),
    ...locations.docs
      .filter((l) => l.type !== 'upcoming')
      .map((l) => ({ id: `l${l.id}`, title: l.name, href: `/branches#${l.slug}`, group: 'location' as const, text: `${l.city} ${l.address ?? ''}` })),
  ]
  return entries
})

export { isDraft }
