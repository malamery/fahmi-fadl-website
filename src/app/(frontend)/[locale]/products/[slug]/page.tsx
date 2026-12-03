import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Calculator } from '@/components/blocks/interactive'
import { CmsImage, ImagePlaceholder } from '@/components/ui/CmsImage'
import { AddToOrderButton } from '@/components/ui/client'
import { PageHeader } from '@/components/ui/PageHeader'
import { BrandIcon, JsonLd, SmartLink } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import { interpolate } from '@/domain/numbers'
import { whatsappHref } from '@/domain/phone'
import { isLocale, localizeHref, locales } from '@/i18n/config'
import { getFamilies, getFamily, getFamilySlugs, getPage, getProducts, getSettings, getUi } from '@/infrastructure/content/queries'
import { buildMetadata, siteUrl } from '@/infrastructure/content/seo'
import type { Document as DocumentDoc, Surface } from '@/payload-types'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  try {
    const slugs = await getFamilySlugs()
    return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const family = await getFamily(slug, locale)
  if (!family) return {}
  return buildMetadata({ locale, path: `/products/${family.slug}`, fallbackTitle: family.name, fallbackDescription: family.summary, meta: family.meta })
}

const UNIT: Record<string, { ar: string; en: string }> = {
  L: { ar: 'لتر', en: 'L' },
  gal: { ar: 'جالون', en: 'gal' },
  kg: { ar: 'كجم', en: 'kg' },
  drum: { ar: 'برميل', en: 'drum' },
}

export default async function FamilyPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const family = await getFamily(slug, locale)
  if (!family) notFound()

  const [ui, products, families, settings, productsPage] = await Promise.all([
    getUi(locale),
    getProducts(family.id, locale),
    getFamilies(locale),
    getSettings(locale),
    getPage('products', locale),
  ])
  const surfaces = (family.surfaces ?? []).filter((s): s is Surface => typeof s === 'object')
  const related = (family.related ?? []).filter((f) => typeof f === 'object')
  const others = (related.length ? related : families.filter((f) => f.id !== family.id)) as typeof families
  const dataSheets = products
    .map((p) => (typeof p.dataSheet === 'object' ? p.dataSheet : null))
    .filter((d): d is DocumentDoc => Boolean(d?.url))

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    name: family.name,
    description: family.summary || undefined,
    url: `${siteUrl()}${localizeHref(`/products/${family.slug}`, locale)}`,
    brand: { '@type': 'Brand', name: locale === 'ar' ? 'دهانات الجوهرة' : 'Al Jawhara Paints' },
    hasVariant: products.map((p) => ({ '@type': 'Product', name: p.name, sku: p.code || undefined })),
  }

  return (
    <>
      <PageHeader
        title={family.name}
        intro={family.summary}
        locale={locale}
        crumbs={[{ label: ui.common.home, href: '/' }, { label: productsPage?.title ?? (locale === 'ar' ? 'المنتجات' : 'Products'), href: '/products' }, { label: family.name }]}
      />
      <div className="container-ff grid gap-10 py-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-card bg-surface">
              <BrandIcon name={family.icon} size={26} />
            </span>
            <AddToOrderButton item={{ key: `f${family.id}`, label: family.name, familyId: family.id, href: `/products/${family.slug}` }} />
            <a
              href={whatsappHref(settings.whatsapp, interpolate(ui.products.inquireMessage, { name: family.name }))}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              {ui.products.inquire}
            </a>
          </div>

          {surfaces.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xl">{ui.products.typicalUses}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {surfaces.map((s) => (
                  <li key={s.id} className="chip">
                    {s.label}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {family.description && (
            <section className="mt-10">
              <RichText data={family.description} />
            </section>
          )}

          <section className="mt-10" aria-labelledby="items-title">
            <h2 id="items-title" className="text-2xl">
              {ui.products.itemsTitle}
            </h2>
            {products.length === 0 ? (
              <p className="mt-3 text-ink-2">{ui.products.itemsEmpty}</p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-panel border border-line">
                <table className="w-full text-start">
                  <thead className="bg-surface text-sm">
                    <tr>
                      <th scope="col" className="p-3 text-start">{ui.products.item}</th>
                      <th scope="col" className="p-3 text-start">{ui.products.code}</th>
                      <th scope="col" className="p-3 text-start">{ui.products.packs}</th>
                      <th scope="col" className="p-3 text-start">{ui.products.dataSheet}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="p-3">
                          <span className="font-semibold">{p.name}</span>
                          {p.finishes && <span className="block text-sm text-ink-2">{p.finishes}</span>}
                          {p.availabilityNote && <span className="block text-sm text-ink-2">{p.availabilityNote}</span>}
                        </td>
                        <td className="num p-3 text-sm">{p.code}</td>
                        <td className="p-3 text-sm">
                          {(p.packSizes ?? []).map((s) => `${s.size} ${UNIT[s.unit ?? 'L']?.[locale] ?? s.unit}`).join('، ')}
                        </td>
                        <td className="p-3 text-sm">
                          {typeof p.dataSheet === 'object' && p.dataSheet?.url ? (
                            <a href={p.dataSheet.url} target="_blank" rel="noopener" className="link-underline">
                              PDF
                            </a>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel mt-10 p-6">
            <h2 className="text-xl">{ui.products.dataSheet}</h2>
            <p className="mt-2 text-ink-2">{ui.products.dataSheetNote}</p>
            {dataSheets.length > 0 && (
              <ul className="mt-4 space-y-2">
                {dataSheets.map((d) => (
                  <li key={d.id}>
                    <a href={d.url!} target="_blank" rel="noopener" className="flex items-center gap-2 font-semibold hover:text-teal">
                      <BrandIcon name="datasheet" size={20} />
                      {d.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-10">
            <Calculator />
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {family.image && typeof family.image === 'object' ? (
            <CmsImage media={family.image} sizes="380px" className="w-full rounded-panel" priority />
          ) : (
            <ImagePlaceholder label={ui.common.imagePending} />
          )}
          <SmartLink href={settings.quotePath || '/quote'} locale={locale} className="btn btn-primary w-full">
            {ui.common.quoteCta}
          </SmartLink>
          {others.length > 0 && (
            <nav aria-labelledby="others-title">
              <h2 id="others-title" className="mb-3 text-lg">
                {ui.products.otherFamilies}
              </h2>
              <ul className="divide-y divide-line rounded-panel border border-line">
                {others.map((f) => (
                  <li key={f.id}>
                    <Link href={localizeHref(`/products/${f.slug}`, locale)} className="flex items-center gap-3 p-3 hover:bg-surface">
                      <BrandIcon name={f.icon} size={20} />
                      {f.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
      </div>
      <JsonLd data={productJsonLd} />
    </>
  )
}
