import { safeHref } from '@/domain/urls'

export const locales = ['ar', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'ar'

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

export const dirOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr')

/**
 * Arabic is served without a prefix (`/products`), English under `/en`.
 * `href` values stored in the CMS are locale-neutral paths (`/products`).
 */
export function localizeHref(href: string | null | undefined, locale: Locale): string {
  if (!href) return locale === defaultLocale ? '/' : `/${locale}`
  href = safeHref(href)
  if (!href.startsWith('/')) return href // external, tel:, mailto:, # (unsafe schemes are already "#")
  if (locale === defaultLocale) return href
  return href === '/' ? `/${locale}` : `/${locale}${href}`
}

/** Strips the locale prefix: `/en/products` → `/products`. */
export function stripLocale(pathname: string): string {
  for (const l of locales) {
    if (l === defaultLocale) continue
    if (pathname === `/${l}`) return '/'
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1)
  }
  return pathname
}

export const isExternal = (href: string) => /^(https?:)?\/\//.test(href)
