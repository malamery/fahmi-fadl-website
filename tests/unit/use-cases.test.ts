import { describe, expect, it, vi } from 'vitest'

import { makeLoyalty, RECEIPT_MAX_BYTES, sniffReceipt, type LoyaltyStore, type PartnerAuth, type ProgramSettings } from '@/application/loyalty'
import { makeSubmitQuote } from '@/application/submit-lead'

const now = new Date('2026-12-02T09:00:00Z')
const meta = { ipHash: 'ip', now }
const logger = { error: vi.fn(), info: vi.fn() }
const allow = { allow: async () => true }
const deny = { allow: async () => false }

function settings(over: Partial<ProgramSettings> = {}): ProgramSettings {
  return {
    enabled: true,
    allowClaims: true,
    requireReceipt: false,
    claimMaxAgeDays: 30,
    tiers: [{ key: 'bronze', name: 'B', minPoints: 0, multiplier: 1 }, { key: 'gold', name: 'G', minPoints: 5000, multiplier: 1.25 }] as ProgramSettings['tiers'],
    types: { painter: { enabled: true, multiplier: 1 }, contractor: { enabled: true, multiplier: 1 }, engineering_office: { enabled: false, multiplier: 1 } },
    customerReferral: { enabled: true, mode: 'percent', percent: 50, fixedPoints: 0, attributionDays: 30 },
    ...over,
  }
}

function fakes(opts: { settings?: Partial<ProgramSettings>; status?: 'pending' | 'active' | 'suspended'; balance?: number; held?: number } = {}) {
  const calls: Record<string, unknown[]> = {}
  const log = (name: string, v: unknown) => ((calls[name] ??= []).push(v), v)
  const store: LoyaltyStore = {
    settings: async () => settings(opts.settings),
    partnerIdByPhone: async (k) => (k === '770000001' ? 1 : null),
    partnerIdByMemberCode: async (c) => (c === 'FF-AAAAAA' ? 1 : null),
    createPartner: async (input) => (log('createPartner', input), { id: 2, memberCode: 'FF-NEW222' }),
    isServingLocation: async (id) => id === 3,
    invoiceTaken: async (inv) => inv === 'DUP',
    createClaim: async (id, claim, receipt) => (log('createClaim', { id, claim, receipt }), { id: 9, reference: 'P-1' }),
    snapshot: async (id) => (id === 1 ? { id: 1, status: opts.status ?? 'active', balance: opts.balance ?? 1000, heldPoints: opts.held ?? 0, lifetimePoints: 1000 } : null),
    reward: async (id) => (id === 5 ? { id: 5, active: true, pointsCost: 800, stock: 2, minTier: null } : id === 6 ? { id: 6, active: true, pointsCost: 10, stock: null, minTier: 'gold' } : null),
    createRedemption: async (id, input) => (log('createRedemption', { id, input }), { id: 4, reference: 'R-1' }),
    cancelRedemption: async (partner, id) => partner === 1 && id === 4,
    updateProfile: async (id, input) => void log('updateProfile', { id, input }),
    contact: async (id) => (id === 1 ? { name: 'Ali', phone: '0770000001', phoneKey: '770000001', locale: 'ar', branchId: 3 } : null),
    createPartnerRequest: async (id, role, input) => (log('createPartnerRequest', { id, role, input }), { id: 8, reference: 'Q-1' }),
    hasOpenReferral: async (phone) => phone === '0733333333',
    partnerIdByMemberCodeActive: async (c) => (c === 'FF-AAAAAA' ? { id: 1, phoneKey: '770000001' } : null),
  }
  const auth: PartnerAuth = {
    login: async (k, p) => (k === '770000001' && p === 'right-pass' ? { ok: true, token: 't', expiresIn: 60 } : k === '770000009' ? { ok: false, reason: 'locked' } : { ok: false, reason: 'invalid' }),
    changePassword: async (_id, current) => (current === 'right-pass' ? 'ok' : 'wrong_password'),
  }
  const notifier = { newPartner: vi.fn(async () => {}), newClaim: vi.fn(async () => {}), newRedemption: vi.fn(async () => {}), newPartnerRequest: vi.fn(async () => {}) }
  return { calls, notifier, make: (rateLimiter = allow) => makeLoyalty({ store, auth, notifier, rateLimiter, logger }) }
}

const signup = { partnerType: 'painter', name: 'Saleh', phone: '0771112222', password: 'long-enough', city: 'Seiyun', specialties: ['Interior'], consent: true }
const claim = { invoiceNumber: 'INV-1', invoiceDate: '2026-12-01', locationId: 3, amount: '500' }
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0, 0])

describe('partner sign-up', () => {
  it('creates the account and notifies staff', async () => {
    const f = fakes()
    expect(await f.make().register(signup, meta)).toEqual({ ok: true, memberCode: 'FF-NEW222' })
    expect(f.notifier.newPartner).toHaveBeenCalledOnce()
  })
  it('works while the program is switched off, so members can be gathered before launch', async () => {
    expect((await fakes({ settings: { enabled: false } }).make().register(signup, meta)).ok).toBe(true)
  })
  it('refuses closed types, taken numbers, unknown branches and unknown invite codes', async () => {
    const l = fakes().make()
    expect(await l.register({ ...signup, partnerType: 'engineering_office', companyName: 'X' }, meta)).toMatchObject({ fieldErrors: { partnerType: 'type_closed' } })
    expect(await l.register({ ...signup, phone: '+967 770 000 001' }, meta)).toMatchObject({ fieldErrors: { phone: 'phone_taken' } })
    expect(await l.register({ ...signup, branchId: 99 }, meta)).toMatchObject({ fieldErrors: { branchId: 'invalid' } })
    expect(await l.register({ ...signup, referralCode: 'FF-ZZZZZZ' }, meta)).toMatchObject({ fieldErrors: { referralCode: 'referral_unknown' } })
  })
  it('links the inviter by their code', async () => {
    const f = fakes()
    await f.make().register({ ...signup, referralCode: 'ff aaaaaa' }, meta)
    expect(f.calls.createPartner[0]).toMatchObject({ referredBy: 1, phone: '771112222' })
  })
  it('bots that fill the hidden field get a fake success and nothing is stored', async () => {
    const f = fakes()
    expect(await f.make().register({ ...signup, website: 'x' }, meta)).toEqual({ ok: true, memberCode: '' })
    expect(f.calls.createPartner).toBeUndefined()
  })
  it('is rate limited', async () => {
    expect(await fakes().make(deny).register(signup, meta)).toEqual({ ok: false, error: 'rate_limited' })
  })
})

describe('partner sign-in', () => {
  it('signs in with any phone format', async () => {
    expect(await fakes().make().login({ phone: '+967770000001', password: 'right-pass' }, meta)).toMatchObject({ ok: true, token: 't' })
  })
  it('gives the same answer for an unknown number and a wrong password', async () => {
    const l = fakes().make()
    const unknown = await l.login({ phone: '0779999999', password: 'right-pass' }, meta)
    const wrong = await l.login({ phone: '0770000001', password: 'nope' }, meta)
    expect(unknown).toEqual(wrong)
    expect(wrong).toMatchObject({ fieldErrors: { _form: 'invalid_login' } })
  })
  it('reports a locked account and respects the rate limit', async () => {
    expect(await fakes().make().login({ phone: '0770000009', password: 'x' }, meta)).toMatchObject({ fieldErrors: { _form: 'locked' } })
    expect(await fakes().make(deny).login({ phone: '0770000001', password: 'right-pass' }, meta)).toEqual({ ok: false, error: 'rate_limited' })
  })
})

describe('invoice claims', () => {
  it('records a valid claim with a checked receipt type', async () => {
    const f = fakes()
    const res = await f.make().submitClaim(1, claim, { data: jpeg, mimetype: 'text/html', name: 'r.jpg', size: jpeg.length }, meta)
    expect(res).toEqual({ ok: true, reference: 'P-1' })
    expect((f.calls.createClaim[0] as { receipt: { mimetype: string } }).receipt.mimetype).toBe('image/jpeg')
  })
  it('is closed when the program is off, claims are off, or the partner is not active', async () => {
    expect(await fakes({ settings: { enabled: false } }).make().submitClaim(1, claim, undefined, meta)).toEqual({ ok: false, error: 'disabled' })
    expect(await fakes({ settings: { allowClaims: false } }).make().submitClaim(1, claim, undefined, meta)).toEqual({ ok: false, error: 'not_allowed' })
    expect(await fakes({ status: 'pending' }).make().submitClaim(1, claim, undefined, meta)).toEqual({ ok: false, error: 'unauthorized' })
    expect(await fakes().make().submitClaim(null, claim, undefined, meta)).toEqual({ ok: false, error: 'unauthorized' })
  })
  it('refuses old or future invoices, duplicates, unknown branches and bad files', async () => {
    const l = fakes().make()
    expect(await l.submitClaim(1, { ...claim, invoiceDate: '2026-10-01' }, undefined, meta)).toMatchObject({ fieldErrors: { invoiceDate: 'date_out_of_range' } })
    expect(await l.submitClaim(1, { ...claim, invoiceNumber: 'DUP' }, undefined, meta)).toMatchObject({ fieldErrors: { invoiceNumber: 'duplicate_invoice' } })
    expect(await l.submitClaim(1, { ...claim, locationId: 7 }, undefined, meta)).toMatchObject({ fieldErrors: { locationId: 'invalid' } })
    const html = Buffer.from('<html><script>x</script></html>')
    expect(await l.submitClaim(1, claim, { data: html, mimetype: 'image/jpeg', name: 'r.jpg', size: html.length }, meta)).toMatchObject({ fieldErrors: { receipt: 'file_type' } })
    expect(await l.submitClaim(1, claim, { data: jpeg, mimetype: 'image/jpeg', name: 'r.jpg', size: RECEIPT_MAX_BYTES + 1 }, meta)).toMatchObject({ fieldErrors: { receipt: 'file_too_large' } })
  })
  it('requires a receipt when the settings say so', async () => {
    expect(await fakes({ settings: { requireReceipt: true } }).make().submitClaim(1, claim, undefined, meta)).toMatchObject({ fieldErrors: { receipt: 'required' } })
  })
  it('recognises receipts by their content', () => {
    expect(sniffReceipt(jpeg)).toBe('image/jpeg')
    expect(sniffReceipt(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))).toBe('image/png')
    expect(sniffReceipt(Buffer.from('RIFF0000WEBPVP8 '))).toBe('image/webp')
    expect(sniffReceipt(Buffer.from('%PDF-1.7 0000'))).toBe('application/pdf')
    expect(sniffReceipt(Buffer.from('GIF89a000000'))).toBeNull()
  })
})

describe('rewards', () => {
  it('requests a reward the partner can afford', async () => {
    expect(await fakes().make().redeem(1, { rewardId: 5, locationId: 3 })).toEqual({ ok: true, reference: 'R-1' })
  })
  it('counts points already held by open requests', async () => {
    expect(await fakes({ held: 300 }).make().redeem(1, { rewardId: 5, locationId: 3 })).toMatchObject({ fieldErrors: { rewardId: 'insufficient_points' } })
  })
  it('keeps tier rewards for the tier', async () => {
    expect(await fakes().make().redeem(1, { rewardId: 6, locationId: 3 })).toMatchObject({ fieldErrors: { rewardId: 'tier_locked' } })
  })
  it('cancels only the partner’s own request', async () => {
    const l = fakes().make()
    expect(await l.cancelRedemption(1, 4)).toEqual({ ok: true })
    expect(await l.cancelRedemption(1, 5)).toEqual({ ok: false, error: 'not_allowed' })
    expect(await l.cancelRedemption(1, '4; drop table')).toMatchObject({ error: 'validation' })
    expect(await l.cancelRedemption(null, 4)).toEqual({ ok: false, error: 'unauthorized' })
  })
})

describe('orders and customer referrals', () => {
  it('an order takes contact details from the account, not the form', async () => {
    const f = fakes()
    await f.make().placeOrder(1, { projectType: 'Villa', city: 'Seiyun', details: 'x', name: 'Someone else', phone: '0700000000' }, meta)
    expect(f.calls.createPartnerRequest[0]).toMatchObject({ role: 'own', input: { name: 'Ali', phone: '0770000001', locationId: 3 } })
  })
  it('a partner cannot refer themselves or a customer someone already referred', async () => {
    const l = fakes().make()
    const r = { customerName: 'Saleh', city: 'Tarim', customerConsent: true }
    expect(await l.referCustomer(1, { ...r, customerPhone: '+967 770000001' })).toMatchObject({ fieldErrors: { customerPhone: 'self_referral' } })
    expect(await l.referCustomer(1, { ...r, customerPhone: '0733333333' })).toMatchObject({ fieldErrors: { customerPhone: 'already_referred' } })
    expect(await l.referCustomer(1, { ...r, customerPhone: '0734444444' })).toEqual({ ok: true, reference: 'Q-1' })
  })
  it('a referral link credits only a valid, recent, different partner', async () => {
    const l = fakes().make()
    const recent = now.getTime() - 86_400_000
    expect(await l.resolveReferral({ code: 'ff-aaaaaa', at: recent }, '0734444444', now)).toBe(1)
    expect(await l.resolveReferral({ code: 'FF-AAAAAA', at: now.getTime() - 40 * 86_400_000 }, '0734444444', now)).toBeUndefined()
    expect(await l.resolveReferral({ code: 'FF-AAAAAA', at: recent }, '0770000001', now)).toBeUndefined()
    expect(await l.resolveReferral({ code: 'FF-AAAAAA', at: recent }, '0733333333', now)).toBeUndefined()
    expect(await l.resolveReferral({ code: { $ne: 1 }, at: recent }, '0734444444', now)).toBeUndefined()
    expect(await fakes({ settings: { enabled: false } }).make().resolveReferral({ code: 'FF-AAAAAA', at: recent }, '0734444444', now)).toBeUndefined()
  })
})

describe('profile and password', () => {
  it('validates the branch and the current password', async () => {
    const l = fakes().make()
    expect(await l.updateProfile(1, { name: 'Ali', city: 'Seiyun', branchId: 99 })).toMatchObject({ fieldErrors: { branchId: 'invalid' } })
    expect(await l.updateProfile(1, { name: 'Ali', city: 'Seiyun', branchId: 3 })).toEqual({ ok: true })
    expect(await l.changePassword(1, { current: 'nope', next: 'long-enough', confirm: 'long-enough' }, meta)).toMatchObject({ fieldErrors: { current: 'wrong_password' } })
    expect(await l.changePassword(1, { current: 'right-pass', next: 'long-enough', confirm: 'long-enough' }, meta)).toEqual({ ok: true })
  })
})

describe('public quote requests', () => {
  const valid = { items: [{ label: 'Interior' }], projectType: 'Villa', city: 'Seiyun', name: 'Ali', phone: '0771234567' }
  function setup(fail?: 'persist' | 'notify') {
    const leads = {
      createQuote: vi.fn(async () => {
        if (fail === 'persist') throw new Error('db down')
        return { id: 1 }
      }),
      setNotificationStatus: vi.fn(async () => {}),
    }
    const notifier = {
      notifyNewQuote: vi.fn(async () => {
        if (fail === 'notify') throw new Error('smtp down')
        return 'sent' as const
      }),
    }
    return { leads, notifier, submit: makeSubmitQuote({ leads, notifier, rateLimiter: allow, logger, random: () => 0 }) }
  }
  it('saves first, then notifies', async () => {
    const s = setup()
    expect(await s.submit(valid, meta, async () => 7)).toEqual({ ok: true, reference: 'Q-261202-AAAA' })
    expect(s.leads.createQuote).toHaveBeenCalledWith(expect.objectContaining({ referredBy: 7, ipHash: 'ip' }))
    expect(s.leads.setNotificationStatus).toHaveBeenCalledWith('quote-requests', 1, 'sent')
  })
  it('keeps the lead when email fails', async () => {
    const s = setup('notify')
    expect((await s.submit(valid, meta)).ok).toBe(true)
    expect(s.leads.setNotificationStatus).toHaveBeenCalledWith('quote-requests', 1, 'failed')
  })
  it('reports a save failure and never stores bot submissions', async () => {
    expect(await setup('persist').submit(valid, meta)).toEqual({ ok: false, error: 'server' })
    const s = setup()
    expect((await s.submit({ ...valid, website: 'spam' }, meta)).ok).toBe(true)
    expect(s.leads.createQuote).not.toHaveBeenCalled()
  })
  it('is rate limited', async () => {
    const leads = { createQuote: vi.fn(), setNotificationStatus: vi.fn() }
    const submit = makeSubmitQuote({ leads, notifier: { notifyNewQuote: vi.fn() }, rateLimiter: deny, logger })
    expect(await submit(valid, meta)).toEqual({ ok: false, error: 'rate_limited' })
  })
})
