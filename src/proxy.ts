import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, locales } from '@/i18n/config'

/**
 * Locale routing + security headers.
 *  - `/en/...` is served as-is (English).
 *  - `/ar/...` permanently redirects to the un-prefixed canonical URL.
 *  - Everything else is rewritten internally to `/ar/...` (Arabic is the default).
 * Admin, API, Next internals and static files are left untouched.
 */
const BYPASS = /^\/(admin|api|next|_next|brand|icons|fonts|media)(\/|$)|\.[a-z0-9]+$/i

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // The admin opens in Arabic unless the person has picked a language (Payload's
  // own `payload-lng` cookie, set by Account > Language). Without this it follows
  // the browser language, which is English for most staff machines.
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (req.cookies.has('payload-lng')) return NextResponse.next()
    const headers = new Headers(req.headers)
    const existing = headers.get('cookie')
    headers.set('cookie', `${existing ? `${existing}; ` : ''}payload-lng=ar`)
    const res = NextResponse.next({ request: { headers } })
    res.cookies.set('payload-lng', 'ar', { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 })
    return res
  }

  if (BYPASS.test(pathname)) return NextResponse.next()

  if (pathname === `/${defaultLocale}` || pathname.startsWith(`/${defaultLocale}/`)) {
    const url = req.nextUrl.clone()
    url.pathname = pathname.slice(defaultLocale.length + 1) || '/'
    return NextResponse.redirect(url, 308)
  }

  const hasLocale = locales.some((l) => l !== defaultLocale && (pathname === `/${l}` || pathname.startsWith(`/${l}/`)))
  if (hasLocale) return NextResponse.next()

  const url = req.nextUrl.clone()
  url.pathname = `/${defaultLocale}${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon).*)'],
}
