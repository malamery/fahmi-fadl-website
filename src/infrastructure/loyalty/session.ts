import 'server-only'

import { cookies } from 'next/headers'
import { cache } from 'react'

import type { Partner } from '@/payload-types'

import { getPayloadClient } from '../payload'

/**
 * Partners get their own httpOnly cookie, separate from the admin cookie, so a
 * partner session can never be mistaken for staff and the two never collide.
 * `__Host-` pins it to this exact host over HTTPS in production.
 */
export const PARTNER_COOKIE = process.env.NODE_ENV === 'production' ? '__Host-ff-partner' : 'ff-partner'

export async function setPartnerSession(token: string, maxAgeSeconds: number) {
  ;(await cookies()).set(PARTNER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeSeconds,
  })
}

/** Returns the signed-in partner (full document), or null. Suspended accounts count as signed out. */
export const getCurrentPartner = cache(async (): Promise<(Partner & { _sid?: string }) | null> => {
  const token = (await cookies()).get(PARTNER_COOKIE)?.value
  if (!token || token.length > 4096) return null
  const payload = await getPayloadClient()
  try {
    const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) })
    if (!user || (user as { collection?: string }).collection !== 'partners') return null
    const doc = await payload.findByID({ collection: 'partners', id: user.id, depth: 1, overrideAccess: true })
    if (doc.status === 'suspended') return null
    return { ...doc, _sid: (user as { _sid?: string })._sid }
  } catch {
    return null
  }
})

/** Ends this device's session server-side (not just the cookie). */
export async function endPartnerSession() {
  const partner = await getCurrentPartner()
  if (partner?._sid) {
    const payload = await getPayloadClient()
    const sessions = ((partner as { sessions?: { id: string }[] }).sessions ?? []).filter((s) => s.id !== partner._sid)
    await payload
      .update({ collection: 'partners', id: partner.id, data: { sessions } as never, overrideAccess: true, context: { skipPartnerHooks: true } })
      .catch(() => undefined)
  }
  ;(await cookies()).delete(PARTNER_COOKIE)
}
