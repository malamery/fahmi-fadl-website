import { fieldErrors } from '@/domain/leads'
import {
  availablePoints,
  checkReward,
  isClaimDateAllowed,
  partnerLoginSchema,
  partnerSignupSchema,
  customerReferralSchema,
  isAttributionValid,
  normalizeMemberCode,
  partnerOrderSchema,
  passwordChangeSchema,
  phoneKey,
  profileSchema,
  purchaseClaimSchema,
  redemptionRequestSchema,
  type PartnerSignup,
  type PurchaseClaim,
  type CustomerReferralRules,
  type Tier,
} from '@/domain/loyalty'

import type { Logger, RateLimiter, RequestMeta } from './ports'

/* ------------------------------------------------------------------ */
/* Ports                                                               */
/* ------------------------------------------------------------------ */

export type ProgramSettings = {
  enabled: boolean
  allowClaims: boolean
  requireReceipt: boolean
  claimMaxAgeDays: number
  tiers: Tier[]
  types: Record<string, { enabled: boolean; multiplier: number; signupBonus?: number }>
  customerReferral: CustomerReferralRules
}

export type PartnerSnapshot = {
  id: number
  status: 'pending' | 'active' | 'suspended'
  balance: number
  heldPoints: number
  lifetimePoints: number
}

export type ReceiptFile = { data: Buffer; mimetype: string; name: string; size: number }

export interface LoyaltyStore {
  settings(): Promise<ProgramSettings>
  partnerIdByPhone(phoneKey: string): Promise<number | null>
  partnerIdByMemberCode(code: string): Promise<number | null>
  createPartner(input: PartnerSignup & { referredBy?: number; ipHash: string }): Promise<{ id: number; memberCode: string }>
  isServingLocation(id: number): Promise<boolean>
  invoiceTaken(invoiceNumber: string, locationId: number): Promise<boolean>
  createClaim(partnerId: number, claim: PurchaseClaim, receipt?: ReceiptFile): Promise<{ id: number; reference: string }>
  snapshot(partnerId: number): Promise<PartnerSnapshot | null>
  reward(id: number): Promise<{ id: number; active: boolean; pointsCost: number; stock: number | null; minTier: string | null } | null>
  createRedemption(partnerId: number, input: { rewardId: number; locationId: number; note?: string }): Promise<{ id: number; reference: string }>
  /** Cancels only the partner's own request, and only while it is still "requested". */
  cancelRedemption(partnerId: number, redemptionId: number): Promise<boolean>
  updateProfile(partnerId: number, input: Record<string, unknown>): Promise<void>
  contact(partnerId: number): Promise<{ name: string; phone: string; phoneKey: string; email?: string | null; locale: 'ar' | 'en'; branchId?: number | null } | null>
  createPartnerRequest(
    partnerId: number,
    role: 'own' | 'referral',
    input: {
      name: string
      phone: string
      email?: string | null
      city: string
      projectType?: string
      projectName?: string
      items: { familyId?: number; label: string }[]
      details?: string
      notes?: string
      preferredChannel: 'whatsapp' | 'call' | 'email'
      locale: 'ar' | 'en'
      locationId?: number | null
    },
  ): Promise<{ id: number; reference: string }>
  /** True if this customer already has an open referral within the window (first referrer keeps credit). */
  hasOpenReferral(customerPhone: string, withinDays: number): Promise<boolean>
  partnerIdByMemberCodeActive(code: string): Promise<{ id: number; phoneKey: string } | null>
}

export interface PartnerAuth {
  login(phoneKey: string, password: string): Promise<{ ok: true; token: string; expiresIn: number } | { ok: false; reason: 'invalid' | 'locked' | 'suspended' }>
  changePassword(partnerId: number, current: string, next: string): Promise<'ok' | 'wrong_password'>
}

export interface LoyaltyNotifier {
  newPartner(p: { id: number; name: string; phone: string; city: string; memberCode: string }): Promise<void>
  newClaim(c: { id: number; reference: string; partnerId: number; invoiceNumber: string }): Promise<void>
  newRedemption(r: { id: number; reference: string; partnerId: number }): Promise<void>
  newPartnerRequest(r: { id: number; reference: string; role: 'own' | 'referral'; city: string; partnerName: string }): Promise<void>
}

export type LoyaltyDeps = {
  store: LoyaltyStore
  auth: PartnerAuth
  notifier: LoyaltyNotifier
  rateLimiter: RateLimiter
  logger: Logger
}

export type Result<T = object> =
  | ({ ok: true } & T)
  | { ok: false; error: 'validation'; fieldErrors: Record<string, string> }
  | { ok: false; error: 'rate_limited' | 'server' | 'unauthorized' | 'disabled' | 'not_allowed' }

const invalid = (fieldErrorsMap: Record<string, string>) => ({ ok: false as const, error: 'validation' as const, fieldErrors: fieldErrorsMap })

export const LIMITS = {
  signup: { max: 3, windowMs: 60 * 60 * 1000 },
  login: { max: 10, windowMs: 15 * 60 * 1000 },
  claim: { max: 15, windowMs: 24 * 60 * 60 * 1000 },
  redeem: { max: 5, windowMs: 24 * 60 * 60 * 1000 },
  order: { max: 20, windowMs: 24 * 60 * 60 * 1000 },
  referral: { max: 20, windowMs: 24 * 60 * 60 * 1000 },
}

export const RECEIPT_MAX_BYTES = 6 * 1024 * 1024

/** Checks the file's first bytes, not just the name or the browser's claim. */
export function sniffReceipt(data: Buffer): string | null {
  if (data.length < 12) return null
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg'
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (data.subarray(0, 4).toString('latin1') === 'RIFF' && data.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp'
  if (data.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf'
  return null
}

/* ------------------------------------------------------------------ */
/* Use cases                                                           */
/* ------------------------------------------------------------------ */

export function makeLoyalty(deps: LoyaltyDeps) {
  const { store, auth, notifier, rateLimiter, logger } = deps

  /** Sign-up is open even while the program is switched off, so staff can gather members before launch. */
  async function register(raw: unknown, meta: RequestMeta): Promise<Result<{ memberCode: string }>> {
    const parsed = partnerSignupSchema.safeParse(raw)
    if (!parsed.success) {
      const errors = fieldErrors(parsed.error)
      if (errors.website === 'spam') return { ok: true, memberCode: '' }
      return invalid(errors)
    }
    if (!(await rateLimiter.allow(`partner-signup:${meta.ipHash}`, LIMITS.signup.max, LIMITS.signup.windowMs))) {
      return { ok: false, error: 'rate_limited' }
    }
    const input = parsed.data
    try {
      const settings = await store.settings()
      const configured = Object.keys(settings.types).length > 0
      if (configured && !settings.types[input.partnerType]?.enabled) return invalid({ partnerType: 'type_closed' })
      if (await store.partnerIdByPhone(input.phone)) return invalid({ phone: 'phone_taken' })
      if (input.branchId && !(await store.isServingLocation(input.branchId))) return invalid({ branchId: 'invalid' })
      let referredBy: number | undefined
      if (input.referralCode) {
        referredBy = (await store.partnerIdByMemberCode(input.referralCode)) ?? undefined
        if (!referredBy) return invalid({ referralCode: 'referral_unknown' })
      }
      const created = await store.createPartner({ ...input, referredBy, ipHash: meta.ipHash })
      notifier
        .newPartner({ id: created.id, name: input.name, phone: input.phone, city: input.city, memberCode: created.memberCode })
        .catch((err) => logger.error('loyalty: signup notification failed', err))
      return { ok: true, memberCode: created.memberCode }
    } catch (err) {
      logger.error('loyalty: signup failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function login(raw: unknown, meta: RequestMeta): Promise<Result<{ token: string; expiresIn: number }>> {
    const parsed = partnerLoginSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    if (!(await rateLimiter.allow(`partner-login:${meta.ipHash}`, LIMITS.login.max, LIMITS.login.windowMs))) {
      return { ok: false, error: 'rate_limited' }
    }
    try {
      const res = await auth.login(parsed.data.phone, parsed.data.password)
      if (res.ok) return { ok: true, token: res.token, expiresIn: res.expiresIn }
      // Same message for unknown number and wrong password: no account enumeration.
      if (res.reason === 'locked') return invalid({ _form: 'locked' })
      if (res.reason === 'suspended') return invalid({ _form: 'suspended' })
      return invalid({ _form: 'invalid_login' })
    } catch (err) {
      logger.error('loyalty: login failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function activePartner(partnerId: number | null) {
    if (!partnerId) return null
    const p = await store.snapshot(partnerId)
    return p && p.status === 'active' ? p : null
  }

  async function submitClaim(partnerId: number | null, raw: unknown, receipt: ReceiptFile | undefined, meta: RequestMeta): Promise<Result<{ reference: string }>> {
    const settings = await store.settings()
    if (!settings.enabled) return { ok: false, error: 'disabled' }
    if (!settings.allowClaims) return { ok: false, error: 'not_allowed' }
    const partner = await activePartner(partnerId)
    if (!partner) return { ok: false, error: 'unauthorized' }

    const parsed = purchaseClaimSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    const claim = parsed.data
    if (!isClaimDateAllowed(claim.invoiceDate, meta.now, settings.claimMaxAgeDays)) return invalid({ invoiceDate: 'date_out_of_range' })

    if (receipt) {
      if (receipt.size > RECEIPT_MAX_BYTES) return invalid({ receipt: 'file_too_large' })
      const sniffed = sniffReceipt(receipt.data)
      if (!sniffed) return invalid({ receipt: 'file_type' })
      receipt = { ...receipt, mimetype: sniffed }
    } else if (settings.requireReceipt) {
      return invalid({ receipt: 'required' })
    }

    if (!(await rateLimiter.allow(`claim:${partner.id}`, LIMITS.claim.max, LIMITS.claim.windowMs))) return { ok: false, error: 'rate_limited' }
    try {
      if (!(await store.isServingLocation(claim.locationId!))) return invalid({ locationId: 'invalid' })
      if (await store.invoiceTaken(claim.invoiceNumber, claim.locationId!)) return invalid({ invoiceNumber: 'duplicate_invoice' })
      const created = await store.createClaim(partner.id, claim, receipt)
      notifier
        .newClaim({ id: created.id, reference: created.reference, partnerId: partner.id, invoiceNumber: claim.invoiceNumber })
        .catch((err) => logger.error('loyalty: claim notification failed', err))
      return { ok: true, reference: created.reference }
    } catch (err) {
      logger.error('loyalty: claim failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function redeem(partnerId: number | null, raw: unknown): Promise<Result<{ reference: string }>> {
    const settings = await store.settings()
    if (!settings.enabled) return { ok: false, error: 'disabled' }
    const partner = await activePartner(partnerId)
    if (!partner) return { ok: false, error: 'unauthorized' }
    const parsed = redemptionRequestSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))

    const reward = await store.reward(parsed.data.rewardId!)
    if (!reward) return invalid({ rewardId: 'invalid' })
    const check = checkReward(
      reward,
      { available: availablePoints(partner.balance, partner.heldPoints), lifetime: partner.lifetimePoints },
      settings.tiers,
    )
    if (!check.ok) return invalid({ rewardId: check.reason })
    if (!(await store.isServingLocation(parsed.data.locationId!))) return invalid({ locationId: 'invalid' })
    if (!(await rateLimiter.allow(`redeem:${partner.id}`, LIMITS.redeem.max, LIMITS.redeem.windowMs))) return { ok: false, error: 'rate_limited' }

    try {
      const created = await store.createRedemption(partner.id, {
        rewardId: reward.id,
        locationId: parsed.data.locationId!,
        note: parsed.data.note,
      })
      notifier
        .newRedemption({ id: created.id, reference: created.reference, partnerId: partner.id })
        .catch((err) => logger.error('loyalty: redemption notification failed', err))
      return { ok: true, reference: created.reference }
    } catch (err) {
      logger.error('loyalty: redemption failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function cancelRedemption(partnerId: number | null, redemptionId: unknown): Promise<Result> {
    const id = Number(redemptionId)
    if (!partnerId) return { ok: false, error: 'unauthorized' }
    if (!Number.isInteger(id) || id <= 0) return invalid({ _form: 'invalid' })
    try {
      return (await store.cancelRedemption(partnerId, id)) ? { ok: true } : { ok: false, error: 'not_allowed' }
    } catch (err) {
      logger.error('loyalty: cancel failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function updateProfile(partnerId: number | null, raw: unknown): Promise<Result> {
    if (!partnerId || !(await store.snapshot(partnerId))) return { ok: false, error: 'unauthorized' }
    const parsed = profileSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    if (parsed.data.branchId && !(await store.isServingLocation(parsed.data.branchId))) return invalid({ branchId: 'invalid' })
    try {
      await store.updateProfile(partnerId, parsed.data)
      return { ok: true }
    } catch (err) {
      logger.error('loyalty: profile update failed', err)
      return { ok: false, error: 'server' }
    }
  }

  async function changePassword(partnerId: number | null, raw: unknown, meta: RequestMeta): Promise<Result> {
    if (!partnerId) return { ok: false, error: 'unauthorized' }
    const parsed = passwordChangeSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    if (!(await rateLimiter.allow(`partner-password:${partnerId}:${meta.ipHash}`, 5, LIMITS.login.windowMs))) return { ok: false, error: 'rate_limited' }
    try {
      const res = await auth.changePassword(partnerId, parsed.data.current, parsed.data.next)
      return res === 'ok' ? { ok: true } : invalid({ current: 'wrong_password' })
    } catch (err) {
      logger.error('loyalty: password change failed', err)
      return { ok: false, error: 'server' }
    }
  }

  /** A partner orders for their own project. Contact details are taken from the account, not the form. */
  async function placeOrder(partnerId: number | null, raw: unknown, meta: RequestMeta): Promise<Result<{ reference: string }>> {
    const settings = await store.settings()
    if (!settings.enabled) return { ok: false, error: 'disabled' }
    const partner = await activePartner(partnerId)
    if (!partner) return { ok: false, error: 'unauthorized' }
    const parsed = partnerOrderSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    if (!(await rateLimiter.allow(`partner-order:${partner.id}`, LIMITS.order.max, LIMITS.order.windowMs))) return { ok: false, error: 'rate_limited' }
    try {
      const c = await store.contact(partner.id)
      if (!c) return { ok: false, error: 'unauthorized' }
      const o = parsed.data
      const created = await store.createPartnerRequest(partner.id, 'own', {
        name: c.name,
        phone: c.phone,
        email: c.email,
        city: o.city,
        projectType: o.projectType,
        projectName: o.projectName,
        items: o.items.map((i) => ({ familyId: i.familyId, label: i.label })),
        details: o.details,
        notes: o.notes,
        preferredChannel: o.preferredChannel,
        locale: c.locale,
        locationId: c.branchId,
      })
      notifier
        .newPartnerRequest({ id: created.id, reference: created.reference, role: 'own', city: o.city, partnerName: c.name })
        .catch((err) => logger.error('partner order: notification failed', err))
      void meta
      return { ok: true, reference: created.reference }
    } catch (err) {
      logger.error('partner order failed', err)
      return { ok: false, error: 'server' }
    }
  }

  /** A partner refers a customer. The first partner to refer an open customer keeps the credit. */
  async function referCustomer(partnerId: number | null, raw: unknown): Promise<Result<{ reference: string }>> {
    const settings = await store.settings()
    if (!settings.enabled) return { ok: false, error: 'disabled' }
    const partner = await activePartner(partnerId)
    if (!partner) return { ok: false, error: 'unauthorized' }
    const parsed = customerReferralSchema.safeParse(raw)
    if (!parsed.success) return invalid(fieldErrors(parsed.error))
    const r = parsed.data
    if (!(await rateLimiter.allow(`partner-referral:${partner.id}`, LIMITS.referral.max, LIMITS.referral.windowMs))) return { ok: false, error: 'rate_limited' }
    try {
      const c = await store.contact(partner.id)
      if (!c) return { ok: false, error: 'unauthorized' }
      if (phoneKey(r.customerPhone) === c.phoneKey) return invalid({ customerPhone: 'self_referral' })
      if (await store.hasOpenReferral(r.customerPhone, settings.customerReferral.attributionDays)) return invalid({ customerPhone: 'already_referred' })
      const created = await store.createPartnerRequest(partner.id, 'referral', {
        name: r.customerName,
        phone: r.customerPhone,
        city: r.city,
        projectType: r.projectType,
        items: [],
        details: r.details,
        notes: `Referred by ${c.name}`,
        preferredChannel: 'call',
        locale: c.locale,
      })
      notifier
        .newPartnerRequest({ id: created.id, reference: created.reference, role: 'referral', city: r.city, partnerName: c.name })
        .catch((err) => logger.error('partner referral: notification failed', err))
      return { ok: true, reference: created.reference }
    } catch (err) {
      logger.error('partner referral failed', err)
      return { ok: false, error: 'server' }
    }
  }

  /**
   * A visitor arrived through a partner's referral link and then sent the public
   * quote form. Returns the partner to credit, or undefined (never an error:
   * attribution must not block a customer's request).
   */
  async function resolveReferral(ref: { code?: unknown; at?: unknown } | undefined, customerPhone: string, now: Date): Promise<number | undefined> {
    try {
      if (!ref || typeof ref.code !== 'string' || ref.code.length > 16) return undefined
      const settings = await store.settings()
      if (!settings.enabled || !settings.customerReferral.enabled) return undefined
      if (!isAttributionValid(Number(ref.at), now.getTime(), settings.customerReferral.attributionDays)) return undefined
      const partner = await store.partnerIdByMemberCodeActive(normalizeMemberCode(ref.code))
      if (!partner || partner.phoneKey === phoneKey(customerPhone)) return undefined
      if (await store.hasOpenReferral(customerPhone, settings.customerReferral.attributionDays)) return undefined
      return partner.id
    } catch (err) {
      logger.error('referral attribution failed', err)
      return undefined
    }
  }

  return { register, login, submitClaim, redeem, cancelRedemption, updateProfile, changePassword, placeOrder, referCustomer, resolveReferral }
}

export type LoyaltyUseCases = ReturnType<typeof makeLoyalty>
