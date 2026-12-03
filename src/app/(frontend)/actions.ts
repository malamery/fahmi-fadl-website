'use server'

import { headers } from 'next/headers'

import type { SubmitResult } from '@/application/submit-lead'
import { getLeadUseCases, getLoyaltyUseCases, hashIp } from '@/infrastructure/container'

/**
 * Server Actions are the only public write path. They carry Next.js'
 * built-in origin check (CSRF protection) and delegate to the use cases.
 */

export async function requestMeta() {
  const h = await headers()
  // On Vercel, x-forwarded-for is set by the edge and cannot be spoofed by clients.
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  return { ipHash: hashIp(ip), userAgent: h.get('user-agent') ?? undefined, now: new Date() }
}

export async function submitQuoteAction(input: unknown): Promise<SubmitResult> {
  if (!input || typeof input !== 'object') return { ok: false, error: 'validation', fieldErrors: { _form: 'required' } }
  const { ref, ...rest } = input as { ref?: { code?: unknown; at?: unknown } }
  const [{ submitQuote }, loyalty, meta] = await Promise.all([getLeadUseCases(), getLoyaltyUseCases(), requestMeta()])
  return submitQuote(rest as never, meta, (phone) => loyalty.resolveReferral(ref, phone, meta.now))
}
