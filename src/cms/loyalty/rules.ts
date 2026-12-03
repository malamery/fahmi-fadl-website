import { sql } from '@payloadcms/db-postgres'
import type { Payload, PayloadRequest } from 'payload'

import { computeBalance, tierFor, type CustomerReferralRules, type LedgerEntry, type LoyaltyRules, type Tier } from '@/domain/loyalty'

/** Reads the program rules from the Loyalty settings global. */
export type ProgramRules = LoyaltyRules & {
  enabled: boolean
  claimMaxAgeDays: number
  customerReferral: CustomerReferralRules
  types: Record<string, { enabled: boolean; multiplier: number; signupBonus?: number }>
}

export async function loadRules(payload: Payload, req?: PayloadRequest, locale: 'ar' | 'en' = 'ar'): Promise<ProgramRules> {
  const g = (await payload.findGlobal({ slug: 'loyalty-settings', depth: 0, locale, req, overrideAccess: true })) as unknown as {
    enabled?: boolean
    partnerTypes?: { key?: string; enabled?: boolean; multiplier?: number; signupBonus?: number | null }[]
    rules?: {
      customerReferral?: { enabled?: boolean; mode?: 'fixed' | 'percent'; fixedPoints?: number; percent?: number; attributionDays?: number }
      basis?: 'amount' | 'litres'
      unitSize?: number
      pointsPerUnit?: number
      signupBonus?: number
      referralBonus?: number
      claimMaxAgeDays?: number
      tiers?: { key?: string; name?: string; minPoints?: number; multiplier?: number }[]
    }
  }
  const r = g.rules ?? {}
  return {
    enabled: Boolean(g.enabled),
    basis: r.basis ?? 'amount',
    unitSize: r.unitSize ?? 0,
    pointsPerUnit: r.pointsPerUnit ?? 0,
    signupBonus: r.signupBonus ?? 0,
    referralBonus: r.referralBonus ?? 0,
    claimMaxAgeDays: r.claimMaxAgeDays ?? 30,
    customerReferral: {
      enabled: r.customerReferral?.enabled ?? false,
      mode: r.customerReferral?.mode ?? 'percent',
      fixedPoints: r.customerReferral?.fixedPoints ?? 0,
      percent: r.customerReferral?.percent ?? 0,
      attributionDays: r.customerReferral?.attributionDays ?? 30,
    },
    types: Object.fromEntries(
      (g.partnerTypes ?? [])
        .filter((t) => t.key)
        .map((t) => [t.key!, { enabled: t.enabled ?? true, multiplier: t.multiplier ?? 1, signupBonus: t.signupBonus ?? undefined }]),
    ),
    tiers: (r.tiers ?? [])
      .filter((t) => t.key)
      .map((t): Tier => ({ key: t.key!, name: t.name ?? t.key!, minPoints: t.minPoints ?? 0, multiplier: t.multiplier ?? 1 })),
  }
}

/**
 * Recomputes a partner's cached totals from the ledger. The ledger is the
 * truth; these fields only make lists and the account page fast.
 */
export async function recomputePartner(payload: Payload, partnerId: number, req?: PayloadRequest) {
  await lockPartnerRow(payload, partnerId, req)
  const [tx, holds, rules] = await Promise.all([
    payload.find({
      collection: 'points-transactions',
      where: { partner: { equals: partnerId } },
      pagination: false,
      depth: 0,
      select: { kind: true, status: true, points: true },
      req,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'redemptions',
      where: { and: [{ partner: { equals: partnerId } }, { status: { equals: 'requested' } }] },
      pagination: false,
      depth: 0,
      select: { pointsCost: true },
      req,
      overrideAccess: true,
    }),
    loadRules(payload, req),
  ])
  const totals = computeBalance(tx.docs as unknown as LedgerEntry[])
  const held = holds.docs.reduce((sum, r) => sum + ((r as { pointsCost?: number }).pointsCost ?? 0), 0)
  const tier = tierFor(totals.lifetime, rules.tiers)
  // Write only the cached columns. A full update would re-save the whole
  // account (including login sessions), and parallel recomputes, such as a
  // bulk approve in the admin, would then collide on the sessions table.
  await payload.db.updateOne({
    collection: 'partners',
    id: partnerId,
    data: { balance: totals.balance, lifetimePoints: totals.lifetime, pendingPoints: totals.pending, heldPoints: held, tierKey: tier?.key ?? null },
    req,
    returning: false,
  })
  return { ...totals, held, tier }
}

/**
 * Serialises recounts for one partner. Two entries saved at the same moment
 * each recount in their own transaction; without the lock the later one can
 * miss the other's row and leave the cached balance short. NO KEY UPDATE does
 * not clash with the key-share lock that inserting a ledger row takes.
 */
async function lockPartnerRow(payload: Payload, partnerId: number, req?: PayloadRequest) {
  const adapter = payload.db as unknown as {
    drizzle: { execute: (q: unknown) => Promise<unknown> }
    sessions?: Record<string | number, { db?: { execute: (q: unknown) => Promise<unknown> } }>
  }
  const id = req?.transactionID ? await req.transactionID : undefined
  const db = (id !== undefined && adapter.sessions?.[id]?.db) || null
  if (!db) return // outside a transaction a lock would be released at once
  await db.execute(sql`select id from partners where id = ${partnerId} for no key update`)
}
