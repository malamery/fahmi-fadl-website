import 'server-only'

import { createHash } from 'crypto'

import { makeLoyalty } from '@/application/loyalty'
import { makeSubmitQuote } from '@/application/submit-lead'

import { payloadLoyaltyNotifier, payloadLoyaltyStore, payloadPartnerAuth } from './loyalty/adapters'
import { payloadEmailNotifier, payloadLeadRepository, payloadLogger, payloadRateLimiter } from './leads/adapters'
import { getPayloadClient } from './payload'

/**
 * Composition root: the single place where use cases are wired to adapters.
 * Swapping email providers or adding an Odoo CRM adapter happens here only.
 */
export async function getLeadUseCases() {
  const payload = await getPayloadClient()
  const logger = payloadLogger(payload)
  const deps = {
    leads: payloadLeadRepository(payload),
    notifier: payloadEmailNotifier(payload, logger),
    rateLimiter: payloadRateLimiter(payload),
    logger,
  }
  return { submitQuote: makeSubmitQuote(deps) }
}

export async function getLoyaltyUseCases() {
  const payload = await getPayloadClient()
  const logger = payloadLogger(payload)
  return makeLoyalty({
    store: payloadLoyaltyStore(payload),
    auth: payloadPartnerAuth(payload),
    notifier: payloadLoyaltyNotifier(payload, logger),
    rateLimiter: payloadRateLimiter(payload),
    logger,
  })
}

/** Salted SHA-256 of the client IP. The raw IP is never persisted. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || process.env.PAYLOAD_SECRET || 'dev'
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32)
}
