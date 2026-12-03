import Link from 'next/link'

import { interpolate } from '@/domain/numbers'
import { telHref } from '@/domain/phone'
import { safeWebUrl } from '@/domain/urls'
import { localizeHref, type Locale } from '@/i18n/config'
import { getFamilies, getFooter, getLocations, getSettings, getUi } from '@/infrastructure/content/queries'

const SOCIAL_LABEL: Record<string, string> = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  x: 'X',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  snapchat: 'Snapchat',
  linkedin: 'LinkedIn',
  telegram: 'Telegram',
}

export async function Footer({ locale }: { locale: Locale }) {
  const [footer, settings, ui, locations, families] = await Promise.all([
    getFooter(locale),
    getSettings(locale),
    getUi(locale),
    getLocations(locale),
    getFamilies(locale),
  ])
  const h = (p: string) => localizeHref(p, locale)
  const logoDark = typeof settings.logoDark === 'object' && settings.logoDark?.url ? settings.logoDark.url : '/brand/logo-reversed.webp'

  const columnLinks = (source: string, links: { label: string; href: string }[] | null | undefined) => {
    if (source === 'branches')
      return locations.filter((l) => l.type === 'hq' || l.type === 'branch').map((l) => ({ label: l.city, href: `/branches#${l.slug}` }))
    if (source === 'agents') return locations.filter((l) => l.type === 'agent').map((l) => ({ label: l.city, href: `/branches#${l.slug}` }))
    if (source === 'families') return families.map((f) => ({ label: f.name, href: `/products/${f.slug}` }))
    return links ?? []
  }

  return (
    <footer data-site-footer className="hero-stage">
      <div className="container-ff grid grid-cols-2 gap-x-6 gap-y-10 py-16 md:grid-cols-[1.5fr_repeat(3,1fr)] md:py-20">
        <div className="col-span-2 md:col-span-1">
          <img src={logoDark} alt={settings.siteName} width={150} height={66} className="h-14 w-auto" loading="lazy" />
          {footer.about && <p className="mt-4 max-w-sm text-white/75">{footer.about}</p>}
          <ul className="mt-4 space-y-1 text-white/85">
            {settings.phone && (
              <li>
                {ui.common.phone}:{' '}
                <a className="num hover:text-teal" href={telHref(settings.phone) ?? undefined} dir="ltr">
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.email && (
              <li>
                <a className="hover:text-teal" href={`mailto:${settings.email}`}>
                  {settings.email}
                </a>
              </li>
            )}
            {settings.registryNumber && <li className="text-sm text-white/60">{settings.registryNumber}</li>}
          </ul>
          {settings.social && settings.social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {settings.social.flatMap((s) => {
                const url = safeWebUrl(s.url)
                return url ? [{ ...s, url }] : []
              }).map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-sm hover:border-teal hover:text-teal">
                    {SOCIAL_LABEL[s.platform] ?? s.platform}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        {(footer.columns ?? []).map((col) => (
          <nav key={col.id ?? col.title} aria-label={col.title}>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/55">{col.title}</h2>
            <ul className="space-y-2.5 text-white/80">
              {columnLinks(col.source ?? 'custom', col.links).map((l) => (
                <li key={`${l.href}-${l.label}`}>
                  <Link href={h(l.href)} className="hover:text-teal">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-ff flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-white/60">
          <p>{interpolate(ui.common.copyright, { year: new Date().getFullYear(), name: settings.siteName })}</p>
          {footer.bottomNote && <p>{footer.bottomNote}</p>}
        </div>
      </div>
    </footer>
  )
}
