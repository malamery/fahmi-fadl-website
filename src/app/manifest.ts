import type { MetadataRoute } from 'next'

import { getPayloadClient } from '@/infrastructure/payload'

export const revalidate = 3600

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  let name = 'مركز فهمي فضل للتجارة العامة'
  let shortName = 'فهمي فضل'
  try {
    const payload = await getPayloadClient()
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
    name = s.siteName || name
    shortName = s.shortName || shortName
  } catch {
    /* defaults */
  }
  return {
    name,
    short_name: shortName,
    lang: 'ar',
    dir: 'rtl',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#121328',
    icons: [{ src: '/favicon.png', sizes: '32x32', type: 'image/png' }, { src: '/brand/logo-mono.webp', sizes: '720x314', type: 'image/webp' }],
  }
}
