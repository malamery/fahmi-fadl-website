/**
 * Builds the URL the admin opens for preview / live preview. The route
 * `/next/preview` checks the logged-in admin session before enabling draft mode.
 */
export function previewPath(path: string, locale?: string | null): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? ''
  const localized = locale && locale !== 'ar' ? `/${locale}${path === '/' ? '' : path}` : path
  return `${base}/next/preview?path=${encodeURIComponent(localized || '/')}`
}
