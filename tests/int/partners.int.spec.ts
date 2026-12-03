/**
 * End-to-end checks of the partner program against a real Postgres database,
 * through the same use cases and adapters the website uses.
 * Requires DATABASE_URL (a disposable database: the test creates its own data
 * and removes it afterwards). Run: npm run test:int
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { makeLoyalty } from '@/application/loyalty'
import { makeSubmitQuote } from '@/application/submit-lead'
import { payloadLeadRepository, payloadLogger } from '@/infrastructure/leads/adapters'
import { payloadLoyaltyStore, payloadPartnerAuth } from '@/infrastructure/loyalty/adapters'

let payload: Payload
let loyalty: ReturnType<typeof makeLoyalty>
let settingsBefore: Record<string, unknown>
let branchId: number
let rewardId: number
const created: { collection: string; id: number }[] = []
const run = Date.now().toString().slice(-7)
const phoneA = `77${run}1`
const phoneB = `77${run}2`
const phoneCustomer = `73${run}9`
const meta = () => ({ ipHash: `test-${Math.random()}`, now: new Date() })
const allow = { allow: async () => true }
const silentNotifier = { newPartner: async () => {}, newClaim: async () => {}, newRedemption: async () => {}, newPartnerRequest: async () => {} }

const staff = async () => {
  const users = await payload.find({ collection: 'users', where: { role: { equals: 'admin' } }, limit: 1 })
  return users.docs[0]
}
const partnerDoc = (id: number) => payload.findByID({ collection: 'partners', id, depth: 0, overrideAccess: true })

beforeAll(async () => {
  payload = await getPayload({ config })
  settingsBefore = (await payload.findGlobal({ slug: 'loyalty-settings', depth: 0 })) as unknown as Record<string, unknown>
  await payload.updateGlobal({
    slug: 'loyalty-settings',
    context: { disableRevalidate: true },
    data: {
      enabled: true,
      rules: {
        basis: 'amount',
        unitSize: 10,
        pointsPerUnit: 1,
        signupBonus: 100,
        referralBonus: 200,
        claimMaxAgeDays: 30,
        allowClaims: true,
        requireReceipt: false,
        customerReferral: { enabled: true, mode: 'percent', percent: 50, attributionDays: 30 },
        tiers: [
          { key: 'bronze', name: 'Bronze', minPoints: 0, multiplier: 1 },
          { key: 'silver', name: 'Silver', minPoints: 1000, multiplier: 1.1 },
        ],
      },
    } as never,
  })
  const loc = await payload.find({ collection: 'locations', where: { type: { equals: 'branch' } }, limit: 1 })
  branchId = loc.docs[0].id as number
  const reward = await payload.create({ collection: 'rewards', data: { name: `Test reward ${run}`, pointsCost: 150, stock: 2, active: true }, context: { disableRevalidate: true } })
  rewardId = reward.id as number
  created.push({ collection: 'rewards', id: rewardId })

  const logger = payloadLogger(payload)
  loyalty = makeLoyalty({ store: payloadLoyaltyStore(payload), auth: payloadPartnerAuth(payload), notifier: silentNotifier, rateLimiter: allow, logger })
})

afterAll(async () => {
  if (!payload) return
  for (const c of created.reverse()) {
    if (c.collection === 'partners') {
      await payload.delete({ collection: 'redemptions', where: { partner: { equals: c.id } }, overrideAccess: true }).catch(() => undefined)
      await payload.delete({ collection: 'partner-files', where: { partner: { equals: c.id } }, overrideAccess: true }).catch(() => undefined)
      await payload.delete({ collection: 'quote-requests', where: { partner: { equals: c.id } }, overrideAccess: true }).catch(() => undefined)
      await payload.delete({ collection: 'points-transactions', where: { partner: { equals: c.id } }, overrideAccess: true, context: { skipRecompute: true } }).catch(() => undefined)
    }
    await payload.delete({ collection: c.collection as 'partners', id: c.id, overrideAccess: true }).catch(() => undefined)
  }
  await payload.updateGlobal({ slug: 'loyalty-settings', data: settingsBefore as never, context: { disableRevalidate: true } })
})

describe('partner program', () => {
  let a: number
  let b: number
  let codeA = ''

  it('registers a contractor (pending) and rejects duplicates and missing company', async () => {
    const missingCompany = await loyalty.register(
      { partnerType: 'contractor', name: 'Test A', phone: phoneA, password: 'Secret-pass-1', city: 'Seiyun', consent: true },
      meta(),
    )
    expect(missingCompany).toMatchObject({ ok: false, error: 'validation', fieldErrors: { companyName: 'required' } })

    const res = await loyalty.register(
      { partnerType: 'contractor', companyName: 'Test Build Co', name: 'Test A', phone: `+967 ${phoneA}`, password: 'Secret-pass-1', city: 'Seiyun', consent: true },
      meta(),
    )
    expect(res.ok).toBe(true)
    if (!res.ok) return
    codeA = res.memberCode
    expect(codeA).toMatch(/^FF-[2-9A-Z]{6}$/)
    const found = await payload.find({ collection: 'partners', where: { memberCode: { equals: codeA } }, overrideAccess: true })
    a = found.docs[0].id as number
    created.push({ collection: 'partners', id: a })
    expect(found.docs[0]).toMatchObject({ status: 'pending', partnerType: 'contractor', username: phoneA })

    const dup = await loyalty.register({ partnerType: 'painter', name: 'Dup', phone: `0${phoneA}`, password: 'Secret-pass-1', city: 'Seiyun', specialties: ['Paint'], consent: true }, meta())
    expect(dup).toMatchObject({ ok: false, fieldErrors: { phone: 'phone_taken' } })
  })

  it('signs in with any common phone format; pending accounts cannot earn', async () => {
    const login = await loyalty.login({ phone: `00967${phoneA}`, password: 'Secret-pass-1' }, meta())
    expect(login.ok).toBe(true)
    const wrong = await loyalty.login({ phone: phoneA, password: 'wrong-password' }, meta())
    expect(wrong).toMatchObject({ ok: false, fieldErrors: { _form: 'invalid_login' } })
    const claim = await loyalty.submitClaim(a, { invoiceNumber: `INV-${run}`, invoiceDate: new Date().toISOString().slice(0, 10), locationId: branchId, amount: '500' }, undefined, meta())
    expect(claim).toMatchObject({ ok: false, error: 'unauthorized' })
  })

  it('activation grants the welcome bonus once', async () => {
    await payload.update({ collection: 'partners', id: a, data: { status: 'active' }, overrideAccess: true })
    await payload.update({ collection: 'partners', id: a, data: { status: 'suspended' }, overrideAccess: true })
    await payload.update({ collection: 'partners', id: a, data: { status: 'active' }, overrideAccess: true })
    expect((await partnerDoc(a)).balance).toBe(100)
  })

  it('a claim is pending until staff approve it; duplicate invoices are refused', async () => {
    const date = new Date().toISOString().slice(0, 10)
    const res = await loyalty.submitClaim(a, { invoiceNumber: `INV-${run}`, invoiceDate: date, locationId: branchId, amount: '2,500' }, undefined, meta())
    expect(res.ok).toBe(true)
    let p = await partnerDoc(a)
    expect(p).toMatchObject({ balance: 100, pendingPoints: 250 })

    const again = await loyalty.submitClaim(a, { invoiceNumber: `INV-${run}`, invoiceDate: date, locationId: branchId, amount: '100' }, undefined, meta())
    expect(again).toMatchObject({ ok: false, fieldErrors: { invoiceNumber: 'duplicate_invoice' } })

    const tx = await payload.find({ collection: 'points-transactions', where: { invoiceNumber: { equals: `INV-${run}` } }, overrideAccess: true })
    await payload.update({ collection: 'points-transactions', id: tx.docs[0].id, data: { status: 'approved' }, user: await staff(), overrideAccess: true })
    p = await partnerDoc(a)
    expect(p).toMatchObject({ balance: 350, pendingPoints: 0, lifetimePoints: 350, tierKey: 'bronze' })

    // Approved entries are final.
    await expect(
      payload.update({ collection: 'points-transactions', id: tx.docs[0].id, data: { status: 'rejected' }, overrideAccess: true }),
    ).rejects.toThrow()
  })

  it('an invited partner earns the inviter a bonus after their first approved purchase', async () => {
    const res = await loyalty.register(
      { partnerType: 'painter', name: 'Test B', phone: phoneB, password: 'Secret-pass-2', city: 'Tarim', specialties: ['Paint'], referralCode: codeA.toLowerCase(), consent: true },
      meta(),
    )
    expect(res.ok).toBe(true)
    const found = await payload.find({ collection: 'partners', where: { username: { equals: phoneB } }, overrideAccess: true })
    b = found.docs[0].id as number
    created.push({ collection: 'partners', id: b })
    await payload.update({ collection: 'partners', id: b, data: { status: 'active' }, overrideAccess: true })
    await payload.create({ collection: 'points-transactions', data: { partner: b, kind: 'purchase', status: 'approved', amount: 1000, invoiceNumber: `B-${run}`, location: branchId }, user: await staff(), overrideAccess: true })
    expect((await partnerDoc(b)).balance).toBe(200) // 100 welcome + 100 purchase
    expect((await partnerDoc(a)).balance).toBe(550) // +200 invite bonus
    // A second purchase does not pay the invite bonus again.
    await payload.create({ collection: 'points-transactions', data: { partner: b, kind: 'purchase', status: 'approved', amount: 100, invoiceNumber: `B2-${run}`, location: branchId }, overrideAccess: true })
    expect((await partnerDoc(a)).balance).toBe(550)
  })

  it('a partner order is attributed to the partner and earns purchase points when won', async () => {
    const res = await loyalty.placeOrder(a, { projectType: 'Villa', city: 'Seiyun', details: '200 m² exterior', projectName: 'Villa 7' }, meta())
    expect(res.ok).toBe(true)
    if (!res.ok) return
    const q = (await payload.find({ collection: 'quote-requests', where: { reference: { equals: res.reference } }, overrideAccess: true })).docs[0]
    expect(q).toMatchObject({ partnerRole: 'own', name: 'Test A — Test Build Co', projectName: 'Villa 7' })
    await payload.update({ collection: 'quote-requests', id: q.id, data: { saleAmount: 3000, saleInvoice: `Q-${run}`, status: 'won' }, overrideAccess: true })
    expect((await partnerDoc(a)).balance).toBe(850) // +300
  })

  it('customer referrals: self-referral and double referral are refused; won sale pays the share', async () => {
    const self = await loyalty.referCustomer(a, { customerName: 'Me', customerPhone: phoneA, city: 'Seiyun', customerConsent: true })
    expect(self).toMatchObject({ ok: false, fieldErrors: { customerPhone: 'self_referral' } })

    const res = await loyalty.referCustomer(a, { customerName: 'Customer', customerPhone: phoneCustomer, city: 'Seiyun', customerConsent: true })
    expect(res.ok).toBe(true)
    const twice = await loyalty.referCustomer(b, { customerName: 'Customer', customerPhone: phoneCustomer, city: 'Seiyun', customerConsent: true })
    expect(twice).toMatchObject({ ok: false, fieldErrors: { customerPhone: 'already_referred' } })

    if (!res.ok) return
    const q = (await payload.find({ collection: 'quote-requests', where: { reference: { equals: res.reference } }, overrideAccess: true })).docs[0]
    await payload.update({ collection: 'quote-requests', id: q.id, data: { saleAmount: 2000, status: 'won' }, overrideAccess: true })
    expect((await partnerDoc(a)).balance).toBe(950) // 50% of 200 points
  })

  it('a referral link credits the partner for a public quote, within the window only', async () => {
    const leads = makeSubmitQuote({ leads: payloadLeadRepository(payload), notifier: { notifyNewQuote: async () => 'skipped' }, rateLimiter: allow, logger: payloadLogger(payload) })
    const now = new Date()
    const input = { items: [{ label: 'Waterproofing' }], projectType: 'Roof', city: 'Seiyun', name: 'Walk-in', phone: `71${run}5`, locale: 'ar' as const }
    const fresh = await leads(input, meta(), (phone) => loyalty.resolveReferral({ code: codeA, at: now.getTime() - 86_400_000 }, phone, now))
    const stale = await leads({ ...input, phone: `71${run}6` }, meta(), (phone) => loyalty.resolveReferral({ code: codeA, at: now.getTime() - 40 * 86_400_000 }, phone, now))
    const qFresh = fresh.ok && (await payload.find({ collection: 'quote-requests', where: { reference: { equals: fresh.reference } }, overrideAccess: true })).docs[0]
    const qStale = stale.ok && (await payload.find({ collection: 'quote-requests', where: { reference: { equals: stale.reference } }, overrideAccess: true })).docs[0]
    const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : v)
    expect(qFresh && idOf(qFresh.partner)).toBe(a)
    expect(qStale && qStale.partner).toBeFalsy()
    for (const q of [qFresh, qStale]) if (q) created.push({ collection: 'quote-requests', id: q.id as number })
  })

  it('approving many pending entries at once keeps totals right and keeps the partner signed in', async () => {
    const before = await partnerDoc(b)
    const sessions = before.sessions?.length ?? 0
    const ids = await Promise.all(
      [1, 2, 3, 4].map(async (n) =>
        (await payload.create({ collection: 'points-transactions', data: { partner: b, kind: 'bonus', status: 'pending', points: 10 * n }, overrideAccess: true })).id,
      ),
    )
    expect((await partnerDoc(b)).pendingPoints).toBe(100)
    const bulk = await payload.update({ collection: 'points-transactions', where: { id: { in: ids } }, data: { status: 'approved' }, overrideAccess: true })
    expect(bulk.errors).toEqual([])
    const after = await partnerDoc(b)
    expect(after).toMatchObject({ balance: (before.balance ?? 0) + 100, pendingPoints: 0 })
    expect(after.sessions?.length ?? 0).toBe(sessions)
  })

  it('reward requests hold points, approval deducts, cancelling refunds, stock follows', async () => {
    const res = await loyalty.redeem(a, { rewardId, locationId: branchId })
    expect(res.ok).toBe(true)
    let p = await partnerDoc(a)
    expect(p).toMatchObject({ balance: 950, heldPoints: 150 })
    const r = (await payload.find({ collection: 'redemptions', where: { partner: { equals: a } }, overrideAccess: true })).docs[0]
    await payload.update({ collection: 'redemptions', id: r.id, data: { status: 'approved' }, overrideAccess: true })
    p = await partnerDoc(a)
    expect(p).toMatchObject({ balance: 800, heldPoints: 0, lifetimePoints: 950 })
    expect((await payload.findByID({ collection: 'rewards', id: rewardId })).stock).toBe(1)
    await payload.update({ collection: 'redemptions', id: r.id, data: { status: 'cancelled' }, overrideAccess: true })
    expect((await partnerDoc(a)).balance).toBe(950)
    expect((await payload.findByID({ collection: 'rewards', id: rewardId })).stock).toBe(2)
    await expect(payload.update({ collection: 'redemptions', id: r.id, data: { status: 'approved' }, overrideAccess: true })).rejects.toThrow()
  })

  it('access control: a partner sees only their own records and never staff data', async () => {
    const user = { ...(await partnerDoc(b)), collection: 'partners' } as never
    const tx = await payload.find({ collection: 'points-transactions', user, overrideAccess: false, limit: 100 })
    expect(tx.docs.length).toBeGreaterThan(0)
    expect(tx.docs.every((d) => (typeof d.partner === 'object' ? d.partner.id : d.partner) === b)).toBe(true)
    const others = await payload.find({ collection: 'partners', user, overrideAccess: false })
    expect(others.docs.map((d) => d.id)).toEqual([b])
    const users = await payload.find({ collection: 'users', user, overrideAccess: false }).catch(() => ({ docs: [] }))
    expect(users.docs).toHaveLength(0)
    const quotes = await payload.find({ collection: 'quote-requests', user, overrideAccess: false }).catch(() => ({ docs: [] }))
    expect(quotes.docs).toHaveLength(0)
    await expect(payload.update({ collection: 'partners', id: b, data: { balance: 99999 }, user, overrideAccess: false })).rejects.toThrow()
    await expect(payload.create({ collection: 'points-transactions', data: { partner: b, kind: 'bonus', status: 'approved', points: 5000 }, user, overrideAccess: false })).rejects.toThrow()
  })
})

describe('data integrity', () => {
  it('refuses to delete a partner that still has ledger entries, and lets a clean one go', async () => {
    const p = await payload.create({
      collection: 'partners',
      data: { partnerType: 'painter', name: 'Guard Test', phone: `71${run}5`, username: `71${run}5`, password: 'Secret-pass-1', city: 'Seiyun', status: 'active' } as never,
      overrideAccess: true,
    })
    await payload.create({ collection: 'points-transactions', data: { partner: p.id, kind: 'bonus', status: 'approved', points: 5 }, overrideAccess: true })
    await expect(payload.delete({ collection: 'partners', id: p.id, overrideAccess: true })).rejects.toThrow(/Cannot delete/)
    await payload.delete({ collection: 'points-transactions', where: { partner: { equals: p.id } }, overrideAccess: true, context: { skipRecompute: true } })
    await payload.delete({ collection: 'partners', id: p.id, overrideAccess: true })
    expect(await payload.count({ collection: 'partners', where: { id: { equals: p.id } }, overrideAccess: true })).toMatchObject({ totalDocs: 0 })
  })

  it('stores campaign tags and customer type on a quote request', async () => {
    const q = await payload.create({
      collection: 'quote-requests',
      data: { reference: `Q-TEST-${run}`, name: 'UTM Test', phone: `70${run}1`, city: 'Seiyun', status: 'new', customerType: 'contractor', utmSource: 'facebook', utmMedium: 'cpc', utmCampaign: 'ramadan' },
      overrideAccess: true,
    })
    const back = await payload.findByID({ collection: 'quote-requests', id: q.id, overrideAccess: true })
    expect(back).toMatchObject({ customerType: 'contractor', utmSource: 'facebook', utmMedium: 'cpc', utmCampaign: 'ramadan' })
    await payload.delete({ collection: 'quote-requests', id: q.id, overrideAccess: true })
  })
})
