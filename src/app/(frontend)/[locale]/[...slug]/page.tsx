import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { PageHeader } from '@/components/ui/PageHeader'
import { isLocale, localizeHref, locales } from '@/i18n/config'
import { findRedirect, getPage, getPageSlugs, getUi } from '@/infrastructure/content/queries'
import { buildMetadata } from '@/infrastructure/content/seo'

type Props = { params: Promise<{ locale: string; slug: string[] }> }

export async function generateStaticParams() {
  try {
    const slugs = await getPageSlugs()
    return locales.flatMap((locale) => slugs.map((s) => ({ locale, slug: [s] })))
  } catch {
    return [] // Database not reachable at build time: pages render on first request.
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || slug.length !== 1) return {}
  const page = await getPage(slug[0], locale)
  if (!page) return {}
  return buildMetadata({ locale, path: `/${page.slug}`, fallbackTitle: page.title, fallbackDescription: page.intro, meta: page.meta })
}

export default async function CmsPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()

  const page = slug.length === 1 && slug[0] !== 'home' ? await getPage(slug[0], locale) : null
  if (!page) {
    // CMS-managed redirects (Settings → Redirects), checked only for unknown paths.
    const path = `/${slug.map(decodeURIComponent).join('/')}`
    const r = await findRedirect(path)
    if (r) (r.permanent ? permanentRedirect : redirect)(localizeHref(r.to, locale))
    notFound()
  }

  const ui = await getUi(locale)
  return (
    <>
      {page.showHeader !== false && (
        <PageHeader
          title={page.title}
          intro={page.intro}
          locale={locale}
          crumbs={[{ label: ui.common.home, href: '/' }, { label: page.title }]}
          meta={page.lastUpdated}
        />
      )}
      <RenderBlocks blocks={page.layout} locale={locale} firstIsHeading={page.showHeader === false} />
    </>
  )
}
