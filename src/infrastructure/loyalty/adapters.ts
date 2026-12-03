import 'server-only'

import type { Payload } from 'payload'

import type { LoyaltyNotifier, LoyaltyStore, PartnerAuth } from '@/application/loyalty'
import type { Logger } from '@/application/ports'
import { loadRules } from '@/cms/loyalty/rules'
import { makeReference } from '@/domain/leads'

import { emailChannel } from '../leads/adapters'

const SERVING = ['hq', 'branch', 'agent']

export function payloadLoyaltyStore(payload: Payload): LoyaltyStore {
  const sys = { overrideAccess: true, depth: 0 } as const
  return {
    async settings() {
      const [rules, g] = await Promise.all([
        loadRules(payload),
        payload.findGlobal({ slug: 'loyalty-settings', depth: 0, overrideAccess: true }),
      ])
      return {
        enabled: rules.enabled,
        allowClaims: g.rules?.allowClaims ?? true,
        requireReceipt: g.rules?.requireReceipt ?? false,
        claimMaxAgeDays: rules.claimMaxAgeDays,
        tiers: rules.tiers,
        types: rules.types,
        customerReferral: rules.customerReferral,
      }
    },
    async partnerIdByPhone(key) {
      const r = await payload.find({ collection: 'partners', where: { username: { equals: key } }, limit: 1, ...sys })
      return (r.docs[0]?.id as number | undefined) ?? null
    },
    async partnerIdByMemberCode(code) {
      const r = await payload.find({
        collection: 'partners',
        where: { and: [{ memberCode: { equals: code } }, { status: { equals: 'active' } }] },
        limit: 1,
        ...sys,
      })
      return (r.docs[0]?.id as number | undefined) ?? null
    },
    async createPartner(input) {
      const doc = await payload.create({
        collection: 'partners',
        ...sys,
        data: {
          partnerType: input.partnerType,
          name: input.name,
          phone: input.phone,
          username: input.phone,
          companyName: input.companyName ?? null,
          registryNumber: input.registryNumber ?? null,
          position: input.position ?? null,
          teamSize: input.teamSize ?? null,
          serviceAreas: input.serviceAreas,
          companyWebsite: input.companyWebsite ?? null,
          about: input.about ?? null,
          password: input.password,
          city: input.city,
          branch: input.branchId ?? null,
          specialties: input.specialties,
          experienceYears: input.experienceYears ?? null,
          referredBy: input.referredBy ?? null,
          consentAt: new Date().toISOString(),
          locale: input.locale,
          status: 'pending',
          balance: 0,
          lifetimePoints: 0,
          pendingPoints: 0,
          heldPoints: 0,
        },
      })
      return { id: doc.id as number, memberCode: doc.memberCode ?? '' }
    },
    async isServingLocation(id) {
      const r = await payload.count({
        collection: 'locations',
        where: { and: [{ id: { equals: id } }, { published: { equals: true } }, { type: { in: SERVING } }] },
        overrideAccess: true,
      })
      return r.totalDocs > 0
    },
    async invoiceTaken(invoiceNumber, locationId) {
      const r = await payload.count({
        collection: 'points-transactions',
        where: {
          and: [
            { kind: { equals: 'purchase' } },
            { invoiceNumber: { equals: invoiceNumber } },
            { location: { equals: locationId } },
            { status: { not_equals: 'rejected' } },
          ],
        },
        overrideAccess: true,
      })
      return r.totalDocs > 0
    },
    async createClaim(partnerId, claim, receipt) {
      let receiptId: number | null = null
      if (receipt) {
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' }[receipt.mimetype] ?? 'bin'
        const file = await payload.create({
          collection: 'partner-files',
          ...sys,
          data: { partner: partnerId, kind: 'receipt' },
          // Server-chosen file name: never trust the uploaded one.
          file: { data: receipt.data, mimetype: receipt.mimetype, name: `receipt-${partnerId}-${Date.now()}.${ext}`, size: receipt.size },
        })
        receiptId = file.id as number
      }
      const doc = await payload.create({
        collection: 'points-transactions',
        ...sys,
        data: {
          partner: partnerId,
          kind: 'purchase',
          status: 'pending',
          source: 'partner',
          invoiceNumber: claim.invoiceNumber,
          invoiceDate: claim.invoiceDate,
          location: claim.locationId,
          amount: claim.amount ?? null,
          litres: claim.litres ?? null,
          receipt: receiptId,
          internalNote: claim.note ?? null,
        },
      })
      return { id: doc.id as number, reference: doc.reference ?? '' }
    },
    async snapshot(partnerId) {
      try {
        const p = await payload.findByID({ collection: 'partners', id: partnerId, ...sys })
        return {
          id: p.id as number,
          status: p.status as 'pending' | 'active' | 'suspended',
          balance: p.balance ?? 0,
          heldPoints: p.heldPoints ?? 0,
          lifetimePoints: p.lifetimePoints ?? 0,
        }
      } catch {
        return null
      }
    },
    async reward(id) {
      try {
        const r = await payload.findByID({ collection: 'rewards', id, ...sys })
        return { id: r.id as number, active: Boolean(r.active), pointsCost: r.pointsCost, stock: r.stock ?? null, minTier: r.minTier ?? null }
      } catch {
        return null
      }
    },
    async createRedemption(partnerId, input) {
      const doc = await payload.create({
        collection: 'redemptions',
        ...sys,
        data: { partner: partnerId, reward: input.rewardId, pickupLocation: input.locationId, note: input.note ?? null, status: 'requested' },
      })
      return { id: doc.id as number, reference: doc.reference ?? '' }
    },
    async cancelRedemption(partnerId, redemptionId) {
      const r = await payload.find({
        collection: 'redemptions',
        where: { and: [{ id: { equals: redemptionId } }, { partner: { equals: partnerId } }, { status: { equals: 'requested' } }] },
        limit: 1,
        ...sys,
      })
      if (!r.docs.length) return false
      await payload.update({ collection: 'redemptions', id: redemptionId, data: { status: 'cancelled' }, ...sys })
      return true
    },
    async contact(partnerId) {
      try {
        const p = await payload.findByID({ collection: 'partners', id: partnerId, ...sys })
        return {
          name: p.companyName ? `${p.name} — ${p.companyName}` : p.name,
          phone: p.phone,
          phoneKey: p.username ?? '',
          email: p.email ?? null,
          locale: (p.locale as 'ar' | 'en') ?? 'ar',
          branchId: typeof p.branch === 'object' ? (p.branch?.id ?? null) : (p.branch ?? null),
        }
      } catch {
        return null
      }
    },
    async createPartnerRequest(partnerId, role, i) {
      const doc = await payload.create({
        collection: 'quote-requests',
        ...sys,
        data: {
          reference: makeReference('Q', new Date()),
          partner: partnerId,
          partnerRole: role,
          projectName: i.projectName ?? null,
          name: i.name,
          phone: i.phone,
          email: i.email ?? null,
          city: i.city,
          projectType: i.projectType ?? null,
          preferredChannel: i.preferredChannel,
          items: i.items.map((x) => ({ family: x.familyId ?? null, label: x.label })),
          details: i.details ?? null,
          notes: i.notes ?? null,
          location: i.locationId ?? null,
          sourcePath: role === 'own' ? '/account/orders' : '/account/referrals',
          locale: i.locale,
          status: 'new',
          notification: 'pending',
        },
      })
      return { id: doc.id as number, reference: doc.reference }
    },
    async hasOpenReferral(customerPhone, withinDays) {
      const since = withinDays > 0 ? new Date(Date.now() - withinDays * 86_400_000).toISOString() : undefined
      const r = await payload.count({
        collection: 'quote-requests',
        overrideAccess: true,
        where: {
          and: [
            { phone: { equals: customerPhone } },
            { partnerRole: { equals: 'referral' } },
            { status: { in: ['new', 'contacted', 'quoted'] } },
            ...(since ? [{ createdAt: { greater_than: since } }] : []),
          ],
        },
      })
      return r.totalDocs > 0
    },
    async partnerIdByMemberCodeActive(code) {
      const r = await payload.find({
        collection: 'partners',
        where: { and: [{ memberCode: { equals: code } }, { status: { equals: 'active' } }] },
        limit: 1,
        ...sys,
      })
      const p = r.docs[0]
      return p ? { id: p.id as number, phoneKey: p.username ?? '' } : null
    },
    async updateProfile(partnerId, input) {
      // Explicit whitelist: a partner can never touch status, points or codes.
      const i = input as {
        name: string
        city: string
        branchId?: number
        specialties: string[]
        experienceYears?: number
        email?: string
        companyName?: string
        registryNumber?: string
        position?: string
        teamSize?: number
        serviceAreas: string[]
        companyWebsite?: string
        about?: string
      }
      const current = await payload.findByID({ collection: 'partners', id: partnerId, depth: 0, overrideAccess: true })
      const business = current.partnerType === 'contractor' || current.partnerType === 'engineering_office'
      await payload.update({
        collection: 'partners',
        id: partnerId,
        ...sys,
        data: {
          name: i.name,
          city: i.city,
          branch: i.branchId ?? null,
          specialties: i.specialties,
          experienceYears: i.experienceYears ?? null,
          email: i.email ?? null,
          ...(business
            ? {
                companyName: i.companyName ?? current.companyName,
                registryNumber: i.registryNumber ?? null,
                position: i.position ?? null,
                teamSize: i.teamSize ?? null,
                serviceAreas: i.serviceAreas,
                companyWebsite: i.companyWebsite ?? null,
                about: i.about ?? null,
              }
            : {}),
        },
        context: { skipPartnerHooks: true },
      })
    },
  }
}

export function payloadPartnerAuth(payload: Payload): PartnerAuth {
  return {
    async login(phoneKey, password) {
      const found = await payload.find({
        collection: 'partners',
        where: { username: { equals: phoneKey } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
        showHiddenFields: true,
      })
      const p = found.docs[0] as { status?: string; lockUntil?: string | null } | undefined
      if (p?.lockUntil && new Date(p.lockUntil) > new Date()) return { ok: false, reason: 'locked' }
      try {
        const res = await payload.login({ collection: 'partners', data: { username: phoneKey, password } })
        if (!res.token) return { ok: false, reason: 'invalid' }
        if ((res.user as { status?: string }).status === 'suspended') return { ok: false, reason: 'suspended' }
        return { ok: true, token: res.token, expiresIn: 60 * 60 * 24 * 14 }
      } catch (err) {
        const name = (err as { name?: string }).name
        if (name === 'LockedAuth') return { ok: false, reason: 'locked' }
        return { ok: false, reason: 'invalid' }
      }
    },
    async changePassword(partnerId, current, next) {
      const p = await payload.findByID({ collection: 'partners', id: partnerId, depth: 0, overrideAccess: true })
      try {
        await payload.login({ collection: 'partners', data: { username: p.username!, password: current } })
      } catch {
        return 'wrong_password'
      }
      // New password, and every other signed-in device is signed out.
      await payload.update({ collection: 'partners', id: partnerId, data: { password: next, sessions: [] }, overrideAccess: true, context: { skipPartnerHooks: true } })
      return 'ok'
    },
  }
}

export function payloadLoyaltyNotifier(payload: Payload, logger: Logger): LoyaltyNotifier {
  const { recipients, send, adminUrl, table } = emailChannel(payload, logger)
  const h2 = (t: string) => `<h2 style="font-family:Tahoma,Arial,sans-serif;color:#121328">${t}</h2>`
  return {
    async newPartner(p) {
      const html = `${h2('تسجيل شريك جديد في البرنامج')}${table([
        ['الاسم', p.name],
        ['الجوال', p.phone],
        ['المدينة', p.city],
        ['رقم العضوية', p.memberCode],
      ])}<p><a href="${adminUrl('partners', p.id)}">مراجعة الحساب واعتماده</a></p>`
      await send(await recipients(p.city), `شريك جديد بانتظار الاعتماد — ${p.memberCode}`, html)
    },
    async newClaim(c) {
      const html = `${h2('فاتورة جديدة للمراجعة')}${table([
        ['المرجع', c.reference],
        ['رقم الفاتورة', c.invoiceNumber],
      ])}<p><a href="${adminUrl('points-transactions', c.id)}">مراجعة الفاتورة</a></p>`
      await send(await recipients(), `فاتورة شريك للمراجعة ${c.reference}`, html)
    },
    async newPartnerRequest(r) {
      const title = r.role === 'own' ? 'طلب جديد من شريك' : 'إحالة عميل جديدة من شريك'
      const html = `${h2(title)}${table([
        ['المرجع', r.reference],
        ['الشريك', r.partnerName],
        ['المدينة', r.city],
      ])}<p><a href="${adminUrl('quote-requests', r.id)}">فتح الطلب</a></p>`
      await send(await recipients(r.city), `${title} ${r.reference}`, html)
    },
    async newRedemption(r) {
      const html = `${h2('طلب مكافأة جديد')}${table([['المرجع', r.reference]])}<p><a href="${adminUrl('redemptions', r.id)}">فتح الطلب</a></p>`
      await send(await recipients(), `طلب مكافأة ${r.reference}`, html)
    },
  }
}
