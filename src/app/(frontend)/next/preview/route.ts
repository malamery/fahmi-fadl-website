import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import type { NextRequest } from 'next/server'

import { getPayloadClient } from '@/infrastructure/payload'

/**
 * Enables draft mode for logged-in editors only. The admin session cookie is
 * verified by Payload; anonymous visitors can never see drafts.
 */
export async function GET(req: NextRequest) {
  const path = req.nextUrl.searchParams.get('path') ?? '/'
  // Only same-site relative paths: prevents open redirects.
  if (!path.startsWith('/') || path.startsWith('//')) return new Response('Invalid path', { status: 400 })

  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: req.headers })
  const role = (user as { role?: string } | null)?.role
  const isStaff = (user as { collection?: string } | null)?.collection === 'users'
  if (!user || !isStaff || (role !== 'admin' && role !== 'editor')) return new Response('Unauthorized', { status: 401 })

  ;(await draftMode()).enable()
  redirect(path)
}
