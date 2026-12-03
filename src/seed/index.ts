/**
 * Launch content seed.  Run:  npm run seed
 *
 * Idempotent: every record is matched by slug (or media filename) and updated
 * in place, so running it twice never duplicates content. Arabic is written
 * first, then English onto the same rows (array/block ids are carried over so
 * the two languages share one structure).
 *
 * An admin user is created only when SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD
 * are set — no credentials live in the code.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import config from '@payload-config'
import { getPayload, type CollectionSlug, type Payload } from 'payload'

import { uiDefaults, uiGlobalSlug } from '../i18n/ui-defaults'
import { FAMILIES, LOCATIONS, SURFACES, articles, type Lang } from './content'
import { globalsContent, loyaltyContent, pages } from './pages'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS = path.resolve(dirname, '../../seed/assets')
const ctx = { disableRevalidate: true }
const LANGS: Lang[] = ['ar', 'en']

type Doc = Record<string, unknown> & { id: number | string }

/** Copy array-row / block ids from `source` into `target`, by position, recursively. */
export function withIds<T>(target: T, source: unknown): T {
  if (Array.isArray(target) && Array.isArray(source)) {
    return target.map((item, i) => {
      const src = source[i]
      if (item && typeof item === 'object' && src && typeof src === 'object') {
        const merged = withIds(item, src) as Record<string, unknown>
        const id = (src as { id?: unknown }).id
        return id !== undefined && !Array.isArray(item) ? { ...merged, id } : merged
      }
      return item
    }) as T
  }
  if (target && typeof target === 'object' && source && typeof source === 'object' && !Array.isArray(target)) {
    const out: Record<string, unknown> = { ...(target as Record<string, unknown>) }
    for (const [k, v] of Object.entries(out)) {
      if (v && typeof v === 'object') out[k] = withIds(v, (source as Record<string, unknown>)[k])
    }
    return out as T
  }
  return target
}

async function upsertBy(
  payload: Payload,
  collection: CollectionSlug,
  where: Record<string, { equals: unknown }>,
  byLang: (lang: Lang) => Record<string, unknown>,
  opts: { drafts?: boolean } = {},
): Promise<Doc> {
  const status = opts.drafts ? { _status: 'published' } : {}
  const found = await payload.find({ collection, where, limit: 1, depth: 0, locale: 'ar', overrideAccess: true, draft: false })
  let doc = found.docs[0] as unknown as Doc | undefined

  const ar = { ...byLang('ar'), ...status }
  doc = doc
    ? ((await payload.update({ collection, id: doc.id, data: withIds(ar, doc) as never, locale: 'ar', depth: 0, context: ctx, overrideAccess: true })) as unknown as Doc)
    : ((await payload.create({ collection, data: ar as never, locale: 'ar', depth: 0, context: ctx, overrideAccess: true })) as unknown as Doc)

  const en = { ...byLang('en'), ...status }
  return (await payload.update({ collection, id: doc.id, data: withIds(en, doc) as never, locale: 'en', depth: 0, context: ctx, overrideAccess: true })) as unknown as Doc
}

async function upsertMedia(payload: Payload, file: string, alt: { ar: string; en: string }): Promise<number> {
  // Matched by Arabic alt text: stored filenames get suffixes when a file already exists on disk.
  const existing = (await payload.find({ collection: 'media', where: { alt: { equals: alt.ar } }, locale: 'ar', limit: 1, depth: 0 })).docs[0]
  let id = existing?.id as number | undefined
  if (!id) {
    const created = await payload.create({ collection: 'media', data: { alt: alt.ar }, filePath: path.join(ASSETS, file), locale: 'ar', context: ctx })
    id = created.id as number
  } else {
    await payload.update({ collection: 'media', id, data: { alt: alt.ar }, locale: 'ar', context: ctx })
  }
  await payload.update({ collection: 'media', id, data: { alt: alt.en }, locale: 'en', context: ctx })
  return id
}

function uiStringsFor(lang: Lang) {
  return Object.fromEntries(
    Object.entries(uiDefaults).map(([group, entries]) => [
      group,
      Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, (v as Record<Lang, string>)[lang]])),
    ]),
  )
}

async function seed() {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  /* Admin user (optional, from env only) */
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const users = await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })
    if (!users.docs.length) {
      await payload.create({ collection: 'users', data: { email, password, name: 'Admin', role: 'admin' } as never })
      log(`admin user created: ${email}`)
    }
  }

  /* Media */
  const logo = await upsertMedia(payload, 'ff-logo-primary.png', { ar: 'شعار مركز فهمي فضل للتجارة العامة', en: 'Fahmi Fadl General Trading Center logo' })
  const logoDark = await upsertMedia(payload, 'ff-logo-reversed.png', { ar: 'شعار مركز فهمي فضل (نسخة للخلفيات الداكنة)', en: 'Fahmi Fadl logo (for dark backgrounds)' })
  const jawhara = await upsertMedia(payload, 'jawhara-logo.png', { ar: 'شعار دهانات الجوهرة', en: 'Al Jawhara Paints logo' })
  await upsertMedia(payload, 'jawhara-logo-white.png', { ar: 'شعار دهانات الجوهرة (أبيض)', en: 'Al Jawhara Paints logo (white)' })
  const og = await upsertMedia(payload, 'og-default.jpg', { ar: 'مركز فهمي فضل — دهانات الجوهرة في اليمن', en: 'Fahmi Fadl — Al Jawhara Paints in Yemen' })
  log('media ready')

  /* Product families */
  const familyIds: Record<string, number | string> = {}
  for (const [i, f] of FAMILIES.entries()) {
    const doc = await upsertBy(
      payload,
      'product-families',
      { slug: { equals: f.slug } },
      (lang) => ({ slug: f.slug, order: (i + 1) * 10, icon: f.icon, name: lang === 'ar' ? f.ar : f.en, summary: lang === 'ar' ? f.sAr : f.sEn }),
      { drafts: true },
    )
    familyIds[f.slug] = doc.id
  }
  log(`${FAMILIES.length} product families`)

  /* Surfaces (no slug — matched by Arabic label) */
  for (const [i, s] of SURFACES.entries()) {
    await upsertBy(payload, 'surfaces', { label: { equals: s.ar } }, (lang) => ({
      label: lang === 'ar' ? s.ar : s.en,
      icon: s.icon,
      order: (i + 1) * 10,
      families: s.families.map((slug) => familyIds[slug]).filter(Boolean),
    }))
  }
  // Link families back to their typical surfaces
  const surfaces = await payload.find({ collection: 'surfaces', limit: 100, depth: 0 })
  for (const [slug, id] of Object.entries(familyIds)) {
    const ids = surfaces.docs.filter((s) => (s.families as unknown[]).includes(id)).map((s) => s.id)
    await payload.update({ collection: 'product-families', id, data: { surfaces: ids, _status: 'published' }, context: ctx })
    void slug
  }
  log(`${SURFACES.length} surfaces`)

  /* Locations */
  for (const [i, l] of LOCATIONS.entries()) {
    const loc = l as (typeof LOCATIONS)[number] & { addressAr?: string; addressEn?: string; phone?: string; notesAr?: string; notesEn?: string }
    await upsertBy(payload, 'locations', { slug: { equals: loc.slug } }, (lang) => ({
      slug: loc.slug,
      type: loc.type,
      order: (i + 1) * 10,
      name: lang === 'ar' ? loc.nameAr : loc.nameEn,
      city: lang === 'ar' ? loc.cityAr : loc.cityEn,
      address: (lang === 'ar' ? loc.addressAr : loc.addressEn) ?? null,
      notes: (lang === 'ar' ? loc.notesAr : loc.notesEn) ?? null,
      phones: loc.phone ? [{ number: loc.phone, label: lang === 'ar' ? 'المركز الرئيسي' : 'Head office' }] : [],
      notifyLeads: loc.type === 'hq',
      published: true,
    }))
  }
  log(`${LOCATIONS.length} locations`)

  /* Articles — left "in review" so a person approves them before they go public */
  const arArticles = articles('ar')
  const enArticles = articles('en')
  for (const [i, a] of arArticles.entries()) {
    const existing = await payload.find({ collection: 'articles', where: { slug: { equals: a.slug } }, limit: 1, depth: 0 })
    const keepStatus = (existing.docs[0] as { reviewStatus?: string } | undefined)?.reviewStatus
    await upsertBy(
      payload,
      'articles',
      { slug: { equals: a.slug } },
      (lang) => {
        const src = lang === 'ar' ? a : enArticles[i]
        return { ...src, slug: a.slug, audience: 'public', reviewStatus: keepStatus ?? 'review', cover: null }
      },
      { drafts: true },
    )
  }
  log(`${arArticles.length} articles (status: in review)`)

  /* Pages */
  const arPages = pages('ar', { jawhara })
  const enPages = pages('en', { jawhara })
  for (const [i, p] of arPages.entries()) {
    await upsertBy(payload, 'pages', { slug: { equals: p.slug } }, (lang) => (lang === 'ar' ? p : enPages[i]) as Record<string, unknown>, { drafts: true })
  }
  log(`${arPages.length} pages`)

  /* Globals */
  for (const lang of LANGS) {
    const g = globalsContent(lang)
    const prev = await Promise.all(
      (['site-settings', 'header', 'footer'] as const).map((slug) => payload.findGlobal({ slug, locale: 'ar', depth: 0 })),
    )
    const settingsPrev = prev[0] as unknown as Record<string, unknown>
    await payload.updateGlobal({
      slug: 'site-settings',
      locale: lang,
      context: ctx,
      data: {
        ...g.settings,
        foundedYear: 2003,
        phone: '05445333',
        logo,
        logoDark,
        seo: { ...(settingsPrev.seo as object), ...g.settings.seo, ogImage: og, allowIndexing: (settingsPrev.seo as { allowIndexing?: boolean })?.allowIndexing ?? true },
      } as never,
    })
    await payload.updateGlobal({ slug: 'header', locale: lang, context: ctx, data: withIds(g.header, prev[1]) as never })
    await payload.updateGlobal({ slug: 'footer', locale: lang, context: ctx, data: withIds(g.footer, prev[2]) as never })
    for (const [group, values] of Object.entries(uiStringsFor(lang))) {
      await payload.updateGlobal({ slug: uiGlobalSlug(group) as never, locale: lang, context: ctx, data: values as never })
    }
  }
  log('globals ready')

  /* Loyalty program: sample rules, switched OFF until the business confirms them */
  const loyaltyPrev = (await payload.findGlobal({ slug: 'loyalty-settings', locale: 'ar', depth: 0 })) as unknown as Record<string, unknown>
  for (const lang of LANGS) {
    const c = loyaltyContent(lang)
    const prev = (await payload.findGlobal({ slug: 'loyalty-settings', locale: 'ar', depth: 0 })) as unknown as Record<string, unknown>
    const { rewards: _r, ...data } = c
    void _r
    await payload.updateGlobal({
      slug: 'loyalty-settings',
      locale: lang,
      context: ctx,
      data: withIds({ ...data, enabled: Boolean(loyaltyPrev.enabled) }, prev) as never,
    })
  }
  const arRewards = loyaltyContent('ar').rewards
  const enRewards = loyaltyContent('en').rewards
  for (const [i, r] of arRewards.entries()) {
    await upsertBy(payload, 'rewards', { name: { equals: r.name } }, (lang) => {
      const src = lang === 'ar' ? r : enRewards[i]
      return { name: src.name, description: src.description, pointsCost: r.pointsCost, minTier: (r as { minTier?: string }).minTier ?? null, active: true, order: (i + 1) * 10 }
    })
  }
  log(`loyalty program (sample rules, ${arRewards.length} rewards, switched off)`)
  log('done ✔')
  process.exit(0)
}

// Top-level await: `payload run` exits as soon as the module import resolves.
try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
