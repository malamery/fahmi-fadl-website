import {
  fieldErrors,
  makeReference,
  quoteRequestSchema,
  type QuoteRequestInput,
} from '@/domain/leads'

import type { LeadRepository, Logger, Notifier, RateLimiter, RequestMeta } from './ports'

export type LeadDeps = {
  leads: LeadRepository
  notifier: Notifier
  rateLimiter: RateLimiter
  logger: Logger
  random?: () => number
}

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; error: 'validation'; fieldErrors: Record<string, string> }
  | { ok: false; error: 'rate_limited' | 'server' }

export const QUOTE_LIMIT = { max: 5, windowMs: 60 * 60 * 1000 }

/**
 * Use case: a visitor submits a quote request.
 * Order matters: validate → rate-limit → persist → notify.
 * Persisting before notifying guarantees a lead is never lost because email failed.
 */
export function makeSubmitQuote(deps: LeadDeps) {
  return async function submitQuote(
    raw: QuoteRequestInput,
    meta: RequestMeta,
    /** Resolves a partner referral link to the partner to credit (optional). */
    attribute?: (customerPhone: string) => Promise<number | undefined>,
  ): Promise<SubmitResult> {
    const parsed = quoteRequestSchema.safeParse(raw)
    if (!parsed.success) {
      const errors = fieldErrors(parsed.error)
      // Honeypot filled: pretend success so bots learn nothing, store nothing.
      if (errors.website === 'spam') return { ok: true, reference: makeReference('Q', meta.now, deps.random) }
      return { ok: false, error: 'validation', fieldErrors: errors }
    }

    if (!(await deps.rateLimiter.allow(`quote:${meta.ipHash}`, QUOTE_LIMIT.max, QUOTE_LIMIT.windowMs))) {
      return { ok: false, error: 'rate_limited' }
    }

    const reference = makeReference('Q', meta.now, deps.random)
    let id: string | number
    try {
      const referredBy = attribute ? await attribute(parsed.data.phone) : undefined
      ;({ id } = await deps.leads.createQuote({ ...parsed.data, reference, ipHash: meta.ipHash, referredBy }))
    } catch (err) {
      deps.logger.error('quote: persist failed', err)
      return { ok: false, error: 'server' }
    }

    try {
      const status = await deps.notifier.notifyNewQuote({ ...parsed.data, reference, id })
      await deps.leads.setNotificationStatus('quote-requests', id, status)
    } catch (err) {
      deps.logger.error('quote: notification failed', err)
      await deps.leads.setNotificationStatus('quote-requests', id, 'failed').catch(() => undefined)
    }

    return { ok: true, reference }
  }
}
