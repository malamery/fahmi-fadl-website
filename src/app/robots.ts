import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/infrastructure/payload'

export const revalidate = 3600

export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  let allow = true
  try {
    const payload = await getPayloadClient()
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
    allow = settings.seo?.allowIndexing !== false
  } catch {
    /* default: allow */
  }
  // Preview deployments must never be indexed.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') allow = false
  return {
    rules: allow
      ? [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/next'] }]
      : [{ userAgent: '*', disallow: '/' }],
    sitemap: allow ? `${base}/sitemap.xml` : undefined,
  }
}
