import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { CmsImage } from '@/components/ui/CmsImage'
import { PrintButton } from '@/components/ui/client'
import { PageHeader } from '@/components/ui/PageHeader'
import { JsonLd, SmartLink } from '@/components/ui/primitives'
import { extractToc, RichText } from '@/components/ui/RichText'
import { interpolate } from '@/domain/numbers'
import { isLocale, localizeHref, locales } from '@/i18n/config'
import { getArticle, getArticleSlugs, getPage, getSettings, getUi } from '@/infrastructure/content/queries'
import { buildMetadata, siteUrl } from '@/infrastructure/content/seo'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  try {
    const slugs = await getArticleSlugs()
    return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale)) return {}
  const article = await getArticle(slug, locale)
  if (!article) return {}
  return buildMetadata({
    locale,
    path: `/tips/${article.slug}`,
    fallbackTitle: article.title,
    fallbackDescription: article.excerpt,
    meta: { ...article.meta, image: article.meta?.image ?? article.cover },
    type: 'article',
  })
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const article = await getArticle(slug, locale)
  if (!article) notFound()
  const [ui, settings, tipsPage] = await Promise.all([getUi(locale), getSettings(locale), getPage('tips', locale)])
  const toc = extractToc(article.body)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt || undefined,
    datePublished: article.publishedAt || article.createdAt,
    dateModified: article.updatedAt,
    inLanguage: locale,
    mainEntityOfPage: `${siteUrl()}${localizeHref(`/tips/${article.slug}`, locale)}`,
    publisher: { '@id': `${siteUrl()}/#organization` },
    author: { '@type': 'Organization', name: settings.siteName },
  }

  return (
    <>
      <PageHeader
        title={article.title}
        intro={article.excerpt}
        locale={locale}
        crumbs={[{ label: ui.common.home, href: '/' }, { label: tipsPage?.title ?? ui.articles.allTips, href: '/tips' }, { label: article.title }]}
        meta={
          <span className="flex flex-wrap items-center gap-3">
            {article.readingTime ? <span>{interpolate(ui.common.minutesRead, { n: article.readingTime })}</span> : null}
            {article.reviewStatus !== 'approved' && (
              <span className="rounded border border-amber-500 px-2 text-amber-700 dark:text-amber-300">{ui.common.draftBadge}</span>
            )}
          </span>
        }
      />
      <div className="container-ff grid gap-12 py-12 lg:grid-cols-[1fr_260px]">
        <article className="min-w-0 max-w-3xl">
          {article.cover && typeof article.cover === 'object' && (
            <CmsImage media={article.cover} sizes="(min-width: 1024px) 768px, 100vw" className="mb-8 w-full rounded-panel" priority />
          )}
          <RichText data={article.body} />
          <div className="mt-12 flex flex-wrap gap-3" data-no-print>
            <SmartLink href={settings.quotePath || '/quote'} locale={locale} className="btn btn-primary">
              {ui.common.quoteCta}
            </SmartLink>
            <PrintButton />
          </div>
        </article>
        {toc.length > 1 && (
          <aside className="hidden lg:block" data-no-print>
            <nav aria-labelledby="toc-title" className="sticky top-24 border-s-2 border-line ps-4">
              <p id="toc-title" className="mb-3 font-semibold">
                {ui.articles.inThisArticle}
              </p>
              <ul className="space-y-2 text-sm text-ink-2">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="hover:text-teal">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}
      </div>
      <JsonLd data={jsonLd} />
    </>
  )
}
