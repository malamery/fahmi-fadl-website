import { describe, expect, it } from 'vitest'

import {
  availablePoints,
  checkReward,
  computeBalance,
  customerReferralPoints,
  customerReferralSchema,
  isAttributionValid,
  isClaimDateAllowed,
  makeMemberCode,
  normalizeMemberCode,
  partnerOrderSchema,
  partnerSignupSchema,
  passwordChangeSchema,
  phoneKey,
  pointsForPurchase,
  profileSchema,
  purchaseClaimSchema,
  tierFor,
  tierProgress,
  type CustomerReferralRules,
  type LedgerEntry,
  type Tier,
} from '@/domain/loyalty'

const rules = { basis: 'amount' as const, unitSize: 10, pointsPerUnit: 1 }
const tiers: Tier[] = [
  { key: 'gold', name: 'Gold', minPoints: 5000, multiplier: 1.25 },
  { key: 'bronze', name: 'Bronze', minPoints: 0, multiplier: 1 },
  { key: 'silver', name: 'Silver', minPoints: 1000, multiplier: 1.1 },
] as Tier[]
const referral: CustomerReferralRules = { enabled: true, mode: 'percent', percent: 50, fixedPoints: 0, attributionDays: 30 }
const DAY = 86_400_000

describe('pointsForPurchase', () => {
  it('earns per full unit and rounds down', () => {
    expect(pointsForPurchase({ amount: 1000 }, rules)).toBe(100)
    expect(pointsForPurchase({ amount: 19.99 }, rules)).toBe(1)
    expect(pointsForPurchase({ amount: 9 }, rules)).toBe(0)
  })
  it('applies the multiplier and still rounds down', () => {
    expect(pointsForPurchase({ amount: 1000 }, rules, 1.25)).toBe(125)
    expect(pointsForPurchase({ amount: 110 }, rules, 1.1)).toBe(12)
  })
  it('uses litres when the basis is litres', () => {
    const byLitre = { basis: 'litres' as const, unitSize: 4, pointsPerUnit: 3 }
    expect(pointsForPurchase({ amount: 9999, litres: 20 }, byLitre)).toBe(15)
    expect(pointsForPurchase({ amount: 9999 }, byLitre)).toBe(0)
  })
  it('never awards for empty, negative or misconfigured input', () => {
    expect(pointsForPurchase({ amount: -100 }, rules)).toBe(0)
    expect(pointsForPurchase({ amount: 100 }, { ...rules, unitSize: 0 })).toBe(0)
    expect(pointsForPurchase({ amount: 100 }, { ...rules, pointsPerUnit: 0 })).toBe(0)
    expect(pointsForPurchase({ amount: 100 }, rules, -2)).toBe(10)
    expect(pointsForPurchase({ amount: 100 }, rules, Number.NaN)).toBe(10)
  })
})

describe('customer referral reward', () => {
  it('pays a share of the sale points', () => {
    expect(customerReferralPoints({ amount: 2000 }, rules, referral)).toBe(100)
    expect(customerReferralPoints({ amount: 2000 }, rules, { ...referral, percent: 250 })).toBe(200)
  })
  it('pays fixed points when configured', () => {
    expect(customerReferralPoints({ amount: 1 }, rules, { ...referral, mode: 'fixed', fixedPoints: 75 })).toBe(75)
  })
  it('pays nothing when switched off', () => {
    expect(customerReferralPoints({ amount: 2000 }, rules, { ...referral, enabled: false })).toBe(0)
  })
  it('honours the link window', () => {
    const now = Date.UTC(2026, 11, 2)
    expect(isAttributionValid(now - 29 * DAY, now, 30)).toBe(true)
    expect(isAttributionValid(now - 31 * DAY, now, 30)).toBe(false)
    expect(isAttributionValid(now - 400 * DAY, now, 0)).toBe(true)
    expect(isAttributionValid(now + DAY, now, 30)).toBe(false)
    expect(isAttributionValid(undefined, now, 30)).toBe(false)
    expect(isAttributionValid(Number.NaN, now, 30)).toBe(false)
  })
})

describe('computeBalance', () => {
  const e = (kind: LedgerEntry['kind'], status: LedgerEntry['status'], points: number): LedgerEntry => ({ kind, status, points })
  it('counts only approved entries in the balance', () => {
    const b = computeBalance([e('signup', 'approved', 100), e('purchase', 'pending', 50), e('purchase', 'rejected', 70)])
    expect(b).toEqual({ balance: 100, lifetime: 100, pending: 50 })
  })
  it('spending lowers the balance but not lifetime points', () => {
    const b = computeBalance([e('purchase', 'approved', 1000), e('redemption', 'approved', -400)])
    expect(b).toEqual({ balance: 600, lifetime: 1000, pending: 0 })
  })
  it('a refund of spent points does not inflate lifetime points', () => {
    const b = computeBalance([e('purchase', 'approved', 1000), e('redemption', 'approved', -400), e('reversal', 'approved', 400)])
    expect(b).toEqual({ balance: 1000, lifetime: 1000, pending: 0 })
  })
  it('reversing an earning lowers lifetime points, never below zero', () => {
    expect(computeBalance([e('purchase', 'approved', 100), e('reversal', 'approved', -100)]).lifetime).toBe(0)
    expect(computeBalance([e('adjustment', 'approved', -50)]).lifetime).toBe(0)
  })
})

describe('tiers', () => {
  it('picks the highest tier reached, whatever the order', () => {
    expect(tierFor(0, tiers)?.key).toBe('bronze')
    expect(tierFor(999, tiers)?.key).toBe('bronze')
    expect(tierFor(1000, tiers)?.key).toBe('silver')
    expect(tierFor(10_000, tiers)?.key).toBe('gold')
    expect(tierFor(10, [])).toBeNull()
  })
  it('reports progress to the next tier', () => {
    expect(tierProgress(500, tiers)).toMatchObject({ remaining: 500, percent: 50 })
    expect(tierProgress(3000, tiers)).toMatchObject({ remaining: 2000, percent: 50 })
    expect(tierProgress(7000, tiers)).toMatchObject({ next: null, remaining: 0, percent: 100 })
  })
})

describe('rewards', () => {
  const reward = { active: true, pointsCost: 500, stock: 3, minTier: null }
  it('holds requested points', () => {
    expect(availablePoints(800, 300)).toBe(500)
    expect(availablePoints(100, 300)).toBe(0)
    expect(availablePoints(100, -50)).toBe(100)
  })
  it('checks active, stock, tier and points in that order', () => {
    expect(checkReward(reward, { available: 500, lifetime: 0 }, tiers)).toEqual({ ok: true })
    expect(checkReward({ ...reward, active: false }, { available: 9999, lifetime: 0 }, tiers)).toMatchObject({ reason: 'inactive' })
    expect(checkReward({ ...reward, stock: 0 }, { available: 9999, lifetime: 0 }, tiers)).toMatchObject({ reason: 'out_of_stock' })
    expect(checkReward({ ...reward, stock: null }, { available: 9999, lifetime: 0 }, tiers)).toEqual({ ok: true })
    expect(checkReward({ ...reward, minTier: 'gold' }, { available: 9999, lifetime: 4999 }, tiers)).toMatchObject({ reason: 'tier_locked' })
    expect(checkReward(reward, { available: 499, lifetime: 0 }, tiers)).toMatchObject({ reason: 'insufficient_points' })
  })
})

describe('identity', () => {
  it('maps every common way of typing a mobile number to one key', () => {
    for (const v of ['771234567', '0771234567', '+967 77 123 4567', '00967771234567', '٧٧١٢٣٤٥٦٧', '77-123-4567']) {
      expect(phoneKey(v)).toBe('771234567')
    }
    expect(phoneKey('')).toBe('')
  })
  it('makes readable member codes and accepts sloppy input', () => {
    const code = makeMemberCode(() => 0.5)
    expect(code).toMatch(/^FF-[2-9A-HJ-NP-Z]{6}$/)
    const many = Array.from({ length: 300 }, () => makeMemberCode().slice(3)).join('')
    expect(many).not.toMatch(/[01OIL]/)
    expect(normalizeMemberCode(' ff-abc234 ')).toBe('FF-ABC234')
    expect(normalizeMemberCode('abc234')).toBe('FF-ABC234')
    expect(normalizeMemberCode('FF ABC٢٣٤')).toBe('FF-ABC234')
    expect(normalizeMemberCode('')).toBe('')
  })
})

describe('sign-up form rules', () => {
  const base = { name: 'Ali', phone: '0771234567', password: 'long-enough', city: 'Seiyun', consent: true }
  it('a painter needs at least one specialty', () => {
    const r = partnerSignupSchema.safeParse({ ...base, partnerType: 'painter' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0]).toMatchObject({ path: ['specialties'], message: 'required' })
    expect(partnerSignupSchema.safeParse({ ...base, partnerType: 'painter', specialties: ['Interior'] }).success).toBe(true)
  })
  it('a contractor or office needs a company name', () => {
    for (const partnerType of ['contractor', 'engineering_office']) {
      const r = partnerSignupSchema.safeParse({ ...base, partnerType })
      expect(r.error?.issues[0]).toMatchObject({ path: ['companyName'] })
      expect(partnerSignupSchema.safeParse({ ...base, partnerType, companyName: 'Co' }).success).toBe(true)
    }
  })
  it('normalises the phone and referral code', () => {
    const r = partnerSignupSchema.parse({ ...base, partnerType: 'contractor', companyName: 'Co', phone: '+967 77 123 4567', referralCode: 'ff-ab23cd' })
    expect(r.phone).toBe('771234567')
    expect(r.referralCode).toBe('FF-AB23CD')
  })
  it('refuses weak passwords, missing consent, bad websites and filled honeypots', () => {
    const ok = { ...base, partnerType: 'contractor', companyName: 'Co' }
    expect(partnerSignupSchema.safeParse({ ...ok, password: 'short' }).success).toBe(false)
    expect(partnerSignupSchema.safeParse({ ...ok, consent: false }).success).toBe(false)
    expect(partnerSignupSchema.safeParse({ ...ok, companyWebsite: 'javascript:alert(1)' }).success).toBe(false)
    expect(partnerSignupSchema.safeParse({ ...ok, companyWebsite: 'https://example.com' }).success).toBe(true)
    expect(partnerSignupSchema.safeParse({ ...ok, website: 'bot' }).success).toBe(false)
    expect(partnerSignupSchema.safeParse({ ...ok, partnerType: 'admin' }).success).toBe(false)
  })
})

describe('claims, orders, referrals and profile', () => {
  it('a claim needs an amount or litres and accepts Arabic digits', () => {
    const base = { invoiceNumber: 'INV-1', invoiceDate: '2026-11-30', locationId: '3' }
    expect(purchaseClaimSchema.safeParse(base).success).toBe(false)
    const r = purchaseClaimSchema.parse({ ...base, amount: '١٬٢٥٠٫٥' })
    expect(r).toMatchObject({ amount: 1250.5, locationId: 3 })
    expect(purchaseClaimSchema.safeParse({ ...base, amount: '-5' }).success).toBe(false)
    expect(purchaseClaimSchema.safeParse({ ...base, amount: '10', invoiceDate: '30/11/2026' }).success).toBe(false)
  })
  it('a claim date must be within the window and not in the future', () => {
    const now = new Date('2026-12-02T10:00:00Z')
    expect(isClaimDateAllowed('2026-12-02', now, 30)).toBe(true)
    expect(isClaimDateAllowed('2026-11-02', now, 30)).toBe(true)
    expect(isClaimDateAllowed('2026-11-01', now, 30)).toBe(false)
    expect(isClaimDateAllowed('2026-12-03', now, 30)).toBe(false)
    expect(isClaimDateAllowed('2020-01-01', now, 0)).toBe(true)
    expect(isClaimDateAllowed('nonsense', now, 0)).toBe(false)
  })
  it('an order needs products or details', () => {
    expect(partnerOrderSchema.safeParse({ projectType: 'Villa', city: 'Seiyun' }).success).toBe(false)
    expect(partnerOrderSchema.safeParse({ projectType: 'Villa', city: 'Seiyun', details: '200 m²' }).success).toBe(true)
  })
  it('a referral needs the customer’s consent', () => {
    const r = { customerName: 'Saleh', customerPhone: '0733 123 456', city: 'Tarim' }
    expect(customerReferralSchema.safeParse(r).success).toBe(false)
    expect(customerReferralSchema.parse({ ...r, customerConsent: true }).customerPhone).toBe('0733123456')
  })
  it('profile and password rules', () => {
    expect(profileSchema.safeParse({ name: 'Ali', city: 'Seiyun', email: 'nope' }).success).toBe(false)
    expect(profileSchema.parse({ name: 'Ali', city: 'Seiyun', email: '' }).email).toBeUndefined()
    expect(passwordChangeSchema.safeParse({ current: 'x', next: 'long-enough', confirm: 'different' }).success).toBe(false)
    expect(passwordChangeSchema.safeParse({ current: 'x', next: 'long-enough', confirm: 'long-enough' }).success).toBe(true)
  })
})
