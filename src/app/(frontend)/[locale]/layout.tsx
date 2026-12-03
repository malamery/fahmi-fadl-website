import '../globals.css'

import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import type { ReactNode } from 'react'

import { FloatingActions } from '@/components/layout/FloatingActions'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { OrderDrawer } from '@/components/layout/OrderDrawer'
import { preferencesScript } from '@/components/layout/preferences-script'
import { LivePreviewListener } from '@/components/layout/Preview'
import { SiteProvider } from '@/components/providers/SiteProvider'
import { JsonLd } from '@/components/ui/primitives'
import { dirOf, isLocale, locales, type Locale } from '@/i18n/config'
import { getLocations, getSettings, getUi, isDraft } from '@/infrastructure/content/queries'
import { siteUrl } from '@/infrastructure/content/seo'

export const dynamicParams = false
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#121328' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const settings = await getSettings(locale)
  const seo = settings.seo ?? {}
  const template = seo.titleTemplate?.includes('%s') ? seo.titleTemplate : `%s | ${settings.siteName}`
  return {
    metadataBase: new URL(siteUrl()),
    title: { template, default: seo.defaultTitle || settings.siteName },
    description: seo.defaultDescription || undefined,
    keywords: seo.keywords || undefined,
    applicationName: settings.siteName,
    icons: { icon: '/favicon.png', apple: '/favicon.png' },
    manifest: '/manifest.webmanifest',
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { 'msvalidate.01': seo.bingVerification } : undefined,
    },
    formatDetection: { telephone: true },
  }
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale: Locale = raw

  const [settings, ui, locations, draft] = await Promise.all([getSettings(locale), getUi(locale), getLocations(locale), isDraft()])
  // English is only served once an editor switches it on.
  if (locale === 'en' && !settings.englishEnabled && !draft) notFound()

  const hq = locations.find((l) => l.type === 'hq')
  const businessType = settings.seo?.businessType ?? 'HomeAndConstructionBusiness'
  const logo = typeof settings.logo === 'object' && settings.logo?.url ? settings.logo.url : '/brand/logo-primary.webp'
  const organization = {
    '@context': 'https://schema.org',
    '@type': businessType,
    '@id': `${siteUrl()}/#organization`,
    name: settings.siteName,
    url: siteUrl(),
    logo: logo.startsWith('http') ? logo : `${siteUrl()}${logo}`,
    foundingDate: settings.foundedYear ? String(settings.foundedYear) : undefined,
    telephone: settings.phone || undefined,
    email: settings.email || undefined,
    address: hq?.address || settings.address ? { '@type': 'PostalAddress', streetAddress: hq?.address || settings.address, addressCountry: 'YE' } : undefined,
    sameAs: (settings.social ?? []).map((s) => s.url),
    department: locations
      .filter((l) => l.type === 'branch' || l.type === 'agent')
      .map((l) => ({ '@type': businessType, name: l.name, address: l.address || l.city, telephone: l.phones?.[0]?.number })),
  }

  const gaId = settings.analytics?.gaMeasurementId?.match(/^G-[A-Z0-9]+$/) ? settings.analytics.gaMeasurementId : null

  return (
    <html lang={locale} dir={dirOf(locale)} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
        <link rel="preload" href="/fonts/cairo-400.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/cairo-700.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body className="min-h-screen">
        <SiteProvider
          value={{
            locale,
            ui,
            quotePath: settings.quotePath || '/quote',
            privacyPath: settings.privacyPath || '/privacy',
            whatsapp: settings.whatsapp || null,
            whatsappMessage: settings.whatsappMessage || '',
            siteName: settings.siteName,
          }}
        >
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary">
            {ui.common.skipToContent}
          </a>
          {draft && (
            <div className="bg-teal px-4 py-2 text-center text-sm font-semibold text-navy" data-no-print>
              {ui.common.previewBanner} ·{' '}
              {/* A route handler, not a page: it needs a full request to clear the preview cookie. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/next/exit-preview" className="underline">
                {ui.common.exitPreview}
              </a>
              <LivePreviewListener serverURL={siteUrl()} />
            </div>
          )}
          <Header locale={locale} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer locale={locale} />
          <OrderDrawer />
          <FloatingActions />
        </SiteProvider>
        <JsonLd data={organization} />
        {settings.analytics?.vercel !== false && process.env.VERCEL && <Script src="/_vercel/insights/script.js" strategy="lazyOnload" />}
        {gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="lazyOnload" />
            <Script id="ga" strategy="lazyOnload">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}',{anonymize_ip:true});`}</Script>
          </>
        )}
      </body>
    </html>
  )
}
