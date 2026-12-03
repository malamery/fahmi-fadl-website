import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { isLocale } from '@/i18n/config'
import { getPage } from '@/infrastructure/content/queries'
import { buildMetadata } from '@/infrastructure/content/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const page = await getPage('home', locale)
  return buildMetadata({ locale, path: '/', fallbackTitle: null, fallbackDescription: page?.intro, meta: page?.meta })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const page = await getPage('home', locale)
  if (!page) notFound()
  return <RenderBlocks blocks={page.layout} locale={locale} firstIsHeading />
}
