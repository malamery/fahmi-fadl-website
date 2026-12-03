import type { Locale } from '@/i18n/config'
import { getFamilies, getHeader, getSearchIndex, getSettings } from '@/infrastructure/content/queries'

import { getProgram } from '@/infrastructure/loyalty/queries'

import { HeaderBar } from './HeaderBar'

export async function Header({ locale }: { locale: Locale }) {
  const [header, families, settings, search, program] = await Promise.all([
    getHeader(locale),
    getFamilies(locale),
    getSettings(locale),
    getSearchIndex(locale),
    getProgram(locale),
  ])
  const logoUrl = (m: unknown, fallback: string) =>
    m && typeof m === 'object' && 'url' in m && typeof (m as { url?: string }).url === 'string' ? (m as { url: string }).url : fallback

  return (
    <HeaderBar
      nav={(header.nav ?? []).map((n) => ({ label: n.label, href: n.href, menu: n.menu === 'families' ? 'families' : 'none' }))}
      families={families.map((f) => ({ name: f.name, slug: f.slug, icon: f.icon, summary: f.summary }))}
      menuFooter={(header.productsMenuFooter ?? []).map((l) => ({ label: l.label, href: l.href }))}
      cta={{ label: header.cta?.label, href: header.cta?.href }}
      logo={{
        light: logoUrl(settings.logo, '/brand/logo-primary.webp'),
        dark: logoUrl(settings.logoDark, '/brand/logo-reversed.webp'),
        alt: settings.siteName,
      }}
      languageSwitch={Boolean(settings.englishEnabled)}
      account={program.visible}
      search={search}
    />
  )
}
