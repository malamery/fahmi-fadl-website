import './(frontend)/globals.css'

import type { Metadata } from 'next'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { preferencesScript } from '@/components/layout/preferences-script'
import { SiteProvider } from '@/components/providers/SiteProvider'
import { getSettings, getUi } from '@/infrastructure/content/queries'

import NotFoundContent from './(frontend)/[locale]/not-found'

/**
 * The site's root layout lives inside the [locale] segment, so Next cannot use
 * that segment's not-found page for missing URLs. This page takes its place:
 * the same header, footer and Arabic message, with a real 404 status.
 */
export const metadata: Metadata = { title: 'الصفحة غير موجودة', robots: { index: false, follow: false } }

export default async function GlobalNotFound() {
  const locale = 'ar' as const
  const [settings, ui] = await Promise.all([getSettings(locale), getUi(locale)])
  return (
    <html lang={locale} dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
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
          <Header locale={locale} />
          <main id="main">
            <NotFoundContent />
          </main>
          <Footer locale={locale} />
        </SiteProvider>
      </body>
    </html>
  )
}
