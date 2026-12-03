import { z } from 'zod'

import { toWesternDigits } from './numbers'
import { isPlausiblePhone, normalizePhone } from './phone'

/**
 * Partners' loyalty program — pure rules, no I/O.
 *
 * The points ledger is the single source of truth: a partner's balance is the
 * sum of their approved transactions. Nothing edits a balance directly, and an
 * approved transaction is never changed; corrections are new reversing entries.
 */

/* ------------------------------------------------------------------ */
/* Rules (edited by staff in the "Loyalty program" settings)           */
/* ------------------------------------------------------------------ */

export type EarnBasis = 'amount' | 'litres'

export type Tier = {
  key: string
  name: string
  /** Lifetime points needed to reach this tier. The first tier should be 0. */
  minPoints: number
  /** Multiplier on purchase points, e.g. 1.25 for +25%. */
  multiplier: number
}

export type LoyaltyRules = {
  basis: EarnBasis
  /** Size of one earning unit: e.g. 1000 (currency) or 1 (litre). */
  unitSize: number
  /** Points earned per unit. */
  pointsPerUnit: number
  signupBonus: number
  referralBonus: number
  tiers: Tier[]
}

export const EARNING_KINDS = ['purchase', 'signup', 'referral', 'customer_referral', 'bonus'] as const
export const TRANSACTION_KINDS = [...EARNING_KINDS, 'adjustment', 'redemption', 'reversal'] as const
export type TransactionKind = (typeof TRANSACTION_KINDS)[number]
export type TransactionStatus = 'pending' | 'approved' | 'rejected'

/* ------------------------------------------------------------------ */
/* Partner types and customer referrals                                */
/* ------------------------------------------------------------------ */

export const PARTNER_TYPES = ['painter', 'contractor', 'engineering_office'] as const
export type PartnerType = (typeof PARTNER_TYPES)[number]
/** Types that represent a business and carry company details. */
export const isBusinessType = (t: string | null | undefined) => t === 'contractor' || t === 'engineering_office'

export type CustomerReferralRules = {
  enabled: boolean
  /** fixed: a set number of points per closed sale; percent: a share of the points the sale would earn. */
  mode: 'fixed' | 'percent'
  fixedPoints: number
  percent: number
  /** How long a referral link keeps credit for a visitor, in days. */
  attributionDays: number
}

/** Points a partner earns when a customer they referred completes a purchase. */
export function customerReferralPoints(
  sale: { amount?: number | null; litres?: number | null },
  rules: Pick<LoyaltyRules, 'basis' | 'unitSize' | 'pointsPerUnit'>,
  referral: CustomerReferralRules,
): number {
  if (!referral.enabled) return 0
  if (referral.mode === 'fixed') return Math.max(0, Math.floor(referral.fixedPoints || 0))
  const pct = Math.min(100, Math.max(0, referral.percent || 0))
  return Math.floor((pointsForPurchase(sale, rules) * pct) / 100)
}

/** A referral link click still counts if it happened within the attribution window. */
export function isAttributionValid(clickedAt: number | null | undefined, now: number, days: number): boolean {
  if (!clickedAt || !Number.isFinite(clickedAt) || clickedAt > now + 60_000) return false
  return days <= 0 || now - clickedAt <= days * 86_400_000
}

export type LedgerEntry = { kind: TransactionKind; status: TransactionStatus; points: number }

/** Points for one purchase. Rounded down so the business never over-awards. */
export function pointsForPurchase(
  purchase: { amount?: number | null; litres?: number | null },
  rules: Pick<LoyaltyRules, 'basis' | 'unitSize' | 'pointsPerUnit'>,
  multiplier = 1,
): number {
  const quantity = rules.basis === 'amount' ? purchase.amount : purchase.litres
  if (!quantity || quantity <= 0 || !rules.unitSize || rules.unitSize <= 0 || !rules.pointsPerUnit) return 0
  const base = Math.floor(quantity / rules.unitSize) * rules.pointsPerUnit
  const m = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1
  return Math.floor(base * m)
}

export type Balance = {
  /** Spendable points: approved entries only. */
  balance: number
  /** Points ever earned (drives the tier). Reversals of earnings count against it. */
  lifetime: number
  /** Earnings waiting for staff review. */
  pending: number
}

export function computeBalance(entries: LedgerEntry[]): Balance {
  let balance = 0
  let lifetime = 0
  let pending = 0
  for (const e of entries) {
    const pts = Math.trunc(e.points) || 0
    if (e.status === 'pending' && pts > 0) pending += pts
    if (e.status !== 'approved') continue
    balance += pts
    if ((EARNING_KINDS as readonly string[]).includes(e.kind) || (e.kind === 'reversal' && pts < 0) || e.kind === 'adjustment') {
      lifetime += pts
    }
  }
  return { balance, lifetime: Math.max(0, lifetime), pending }
}

/** Tiers sorted by threshold. */
export const sortTiers = (tiers: Tier[]) => [...tiers].sort((a, b) => a.minPoints - b.minPoints)

export function tierFor(lifetime: number, tiers: Tier[]): Tier | null {
  let current: Tier | null = null
  for (const t of sortTiers(tiers)) if (lifetime >= t.minPoints) current = t
  return current
}

export type TierProgress = {
  current: Tier | null
  next: Tier | null
  /** Points still needed to reach `next`. */
  remaining: number
  /** 0–100 progress from current to next tier. */
  percent: number
}

export function tierProgress(lifetime: number, tiers: Tier[]): TierProgress {
  const sorted = sortTiers(tiers)
  const current = tierFor(lifetime, sorted)
  const next = sorted.find((t) => t.minPoints > lifetime) ?? null
  if (!next) return { current, next: null, remaining: 0, percent: 100 }
  const floor = current?.minPoints ?? 0
  const span = next.minPoints - floor
  const percent = span > 0 ? Math.min(100, Math.max(0, Math.round(((lifetime - floor) / span) * 100))) : 0
  return { current, next, remaining: next.minPoints - lifetime, percent }
}

/** Points a partner can still spend after holding requested redemptions. */
export function availablePoints(balance: number, heldByRequests: number): number {
  return Math.max(0, balance - Math.max(0, heldByRequests))
}

export type RewardCheck = { ok: true } | { ok: false; reason: 'inactive' | 'out_of_stock' | 'tier_locked' | 'insufficient_points' }

export function checkReward(
  reward: { active?: boolean | null; pointsCost: number; stock?: number | null; minTier?: string | null },
  partner: { available: number; lifetime: number },
  tiers: Tier[],
): RewardCheck {
  if (!reward.active) return { ok: false, reason: 'inactive' }
  if (reward.stock !== null && reward.stock !== undefined && reward.stock <= 0) return { ok: false, reason: 'out_of_stock' }
  if (reward.minTier) {
    const needed = tiers.find((t) => t.key === reward.minTier)
    if (needed && partner.lifetime < needed.minPoints) return { ok: false, reason: 'tier_locked' }
  }
  if (partner.available < reward.pointsCost) return { ok: false, reason: 'insufficient_points' }
  return { ok: true }
}

/* ------------------------------------------------------------------ */
/* Identity                                                            */
/* ------------------------------------------------------------------ */

/**
 * Canonical login key for a mobile number, so "+967 77…", "0096777…",
 * "077…" and "77…" all reach the same account. 967 is Yemen's country code.
 */
export function phoneKey(raw: string | null | undefined): string {
  let d = normalizePhone(raw).replace('+', '')
  if (d.startsWith('967') && d.length >= 11) d = d.slice(3)
  if (d.startsWith('0')) d = d.replace(/^0+/, '')
  return d
}

/** Unambiguous alphabet (no 0/O, 1/I/L) for codes read aloud at the counter. */
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'

export function makeMemberCode(random: () => number = Math.random): string {
  let s = ''
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[Math.floor(random() * CODE_ALPHABET.length)]
  return `FF-${s}`
}

export function normalizeMemberCode(raw: string | null | undefined): string {
  const s = toWesternDigits(raw ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '')
  if (!s) return ''
  const body = s.startsWith('FF') ? s.slice(2) : s
  return `FF-${body}`
}

/* ------------------------------------------------------------------ */
/* Input schemas (shared by client forms, server actions and tests)    */
/* ------------------------------------------------------------------ */

const trimmed = (max: number) => z.string().trim().max(max, 'too_long')

const mobile = z
  .string()
  .trim()
  .min(1, 'required')
  .max(32, 'too_long')
  .refine(isPlausiblePhone, 'invalid_phone')
  .transform(phoneKey)

export const PASSWORD_MIN = 8

const password = z.string().min(PASSWORD_MIN, 'password_short').max(128, 'too_long')

const optionalId = z
  .union([z.number(), z.string()])
  .optional()
  .nullable()
  .transform((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)))
  .refine((v) => v === undefined || (Number.isInteger(v) && v > 0), 'invalid')

const decimal = z
  .union([z.number(), z.string()])
  .optional()
  .transform((v) => {
    if (v === undefined || v === '') return undefined
    const n = typeof v === 'number' ? v : Number(toWesternDigits(v).replace(/[,٬\s]/g, '').replace('٫', '.'))
    return Number.isFinite(n) ? n : NaN
  })
  .refine((v) => v === undefined || (v > 0 && v < 1e12), 'invalid_number')

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, 'too_long')
    .optional()
    .transform((v) => (v ? v : undefined))

const optionalUrl = optionalText(200).refine((v) => v === undefined || /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v), 'invalid_url')

/** Company details, used by contractors and engineering offices (and editable on the profile). */
const businessFields = {
  companyName: optionalText(160),
  registryNumber: optionalText(40),
  position: optionalText(80),
  teamSize: z.coerce.number().int().min(1).max(100000).optional(),
  serviceAreas: z.array(trimmed(80)).max(20, 'too_many').default([]),
  companyWebsite: optionalUrl,
  about: optionalText(1000),
}

export const partnerSignupSchema = z
  .object({
    partnerType: z.enum(PARTNER_TYPES, { error: 'required' }),
    name: trimmed(120).min(2, 'required'),
    phone: mobile,
    password,
    city: trimmed(120).min(1, 'required'),
    branchId: optionalId,
    specialties: z.array(trimmed(80)).max(10, 'too_many').default([]),
    experienceYears: z.coerce.number().int().min(0).max(60).optional(),
    ...businessFields,
    referralCode: z
      .string()
      .trim()
      .max(16, 'too_long')
      .optional()
      .transform((v) => (v ? normalizeMemberCode(v) : undefined)),
    consent: z.literal(true, { error: 'consent_required' }),
    locale: z.enum(['ar', 'en']).default('ar'),
    website: z.string().max(0, 'spam').default(''),
  })
  .superRefine((v, ctx) => {
    if (isBusinessType(v.partnerType) && !v.companyName) ctx.addIssue({ code: 'custom', path: ['companyName'], message: 'required' })
    if (!isBusinessType(v.partnerType) && v.specialties.length === 0) ctx.addIssue({ code: 'custom', path: ['specialties'], message: 'required' })
  })
export type PartnerSignupInput = z.input<typeof partnerSignupSchema>
export type PartnerSignup = z.output<typeof partnerSignupSchema>

export const partnerLoginSchema = z.object({
  phone: mobile,
  password: z.string().min(1, 'required').max(128, 'too_long'),
})

export const purchaseClaimSchema = z
  .object({
    invoiceNumber: trimmed(40).min(1, 'required'),
    invoiceDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid_date'),
    locationId: optionalId.refine((v) => v !== undefined, 'required'),
    amount: decimal,
    litres: decimal,
    note: trimmed(500).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.amount === undefined && v.litres === undefined) ctx.addIssue({ code: 'custom', path: ['amount'], message: 'required' })
  })
export type PurchaseClaim = z.output<typeof purchaseClaimSchema>

/** Invoice date must not be in the future nor older than `maxAgeDays`. */
export function isClaimDateAllowed(isoDate: string, now: Date, maxAgeDays: number): boolean {
  const d = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return false
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  if (d.getTime() > today) return false
  return maxAgeDays <= 0 || today - d.getTime() <= maxAgeDays * 86_400_000
}

export const redemptionRequestSchema = z.object({
  rewardId: optionalId.refine((v) => v !== undefined, 'required'),
  locationId: optionalId.refine((v) => v !== undefined, 'required'),
  note: trimmed(300).optional(),
})

export const profileSchema = z.object({
  ...businessFields,
  name: trimmed(120).min(2, 'required'),
  city: trimmed(120).min(1, 'required'),
  branchId: optionalId,
  specialties: z.array(trimmed(80)).max(10, 'too_many').default([]),
  experienceYears: z.coerce.number().int().min(0).max(60).optional(),
  email: z
    .string()
    .trim()
    .max(160, 'too_long')
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => v === undefined || z.email().safeParse(v).success, 'invalid_email'),
})

export const passwordChangeSchema = z
  .object({ current: z.string().min(1, 'required').max(128), next: password, confirm: z.string() })
  .refine((v) => v.next === v.confirm, { path: ['confirm'], message: 'password_mismatch' })

/** A partner orders for their own project, from their account. Contact details come from the account. */
export const partnerOrderSchema = z
  .object({
    projectName: optionalText(160),
    projectType: trimmed(80).min(1, 'required'),
    city: trimmed(120).min(1, 'required'),
    items: z.array(z.object({ familyId: optionalId, label: trimmed(120).min(1) })).max(20, 'too_many').default([]),
    details: optionalText(2000),
    notes: optionalText(1000),
    preferredChannel: z.enum(['whatsapp', 'call', 'email']).default('whatsapp'),
  })
  .superRefine((v, ctx) => {
    if (v.items.length === 0 && !v.details) ctx.addIssue({ code: 'custom', path: ['items'], message: 'items_required' })
  })
export type PartnerOrder = z.output<typeof partnerOrderSchema>

/** A partner refers a customer who needs paint. The customer must have agreed to be contacted. */
export const customerReferralSchema = z.object({
  customerName: trimmed(120).min(2, 'required'),
  customerPhone: z
    .string()
    .trim()
    .min(1, 'required')
    .max(32, 'too_long')
    .refine(isPlausiblePhone, 'invalid_phone')
    .transform(normalizePhone),
  city: trimmed(120).min(1, 'required'),
  projectType: optionalText(80),
  details: optionalText(2000),
  customerConsent: z.literal(true, { error: 'consent_required' }),
})
export type CustomerReferral = z.output<typeof customerReferralSchema>
