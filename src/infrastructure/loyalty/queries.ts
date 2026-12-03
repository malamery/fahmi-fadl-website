import 'server-only'

import { cache } from 'react'

import type { Tier } from '@/domain/loyalty'
import type { Locale } from '@/i18n/config'
import type { LoyaltySetting, PointsTransaction, Redemption, Reward } from '@/payload-types'

import { isDraft } from '../content/queries'
import { getPayloadClient } from '../payload'

export type Program = LoyaltySetting & {
  /** Visitors see the program only when it is on; staff previewing (draft mode) always see it. */
  visible: boolean
  preview: boolean
  tierList: (Tier & { color: string; perks: string[] })[]
}

export const getProgram = cache(async (locale: Locale): Promise<Program> => {
  const payload = await getPayloadClient()
  const [g, draft] = await Promise.all([
    payload.findGlobal({ slug: 'loyalty-settings', locale, depth: 1, overrideAccess: false, fallbackLocale: 'ar' }),
    isDraft(),
  ])
  const tierList = (g.rules?.tiers ?? [])
    .filter((t) => t.key)
    .map((t) => ({
      key: t.key,
      name: t.name,
      minPoints: t.minPoints ?? 0,
      multiplier: t.multiplier ?? 1,
      color: t.color ?? 'teal',
      perks: (t.perks ?? '').split('\n').map((x) => x.trim()).filter(Boolean),
    }))
    .sort((a, b) => a.minPoints - b.minPoints)
  return { ...g, visible: Boolean(g.enabled) || draft, preview: !g.enabled && draft, tierList }
})

export const getRewards = cache(async (locale: Locale): Promise<Reward[]> => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'rewards',
    where: { active: { equals: true } },
    sort: 'order',
    limit: 100,
    depth: 1,
    locale,
    fallbackLocale: 'ar',
    overrideAccess: false,
  })
  return res.docs
})

export async function getActivity(partnerId: number, locale: Locale, limit = 50): Promise<PointsTransaction[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'points-transactions',
    where: { partner: { equals: partnerId } },
    sort: '-createdAt',
    limit,
    depth: 1,
    locale,
    fallbackLocale: 'ar',
    overrideAccess: true,
    select: {
      reference: true,
      kind: true,
      status: true,
      points: true,
      invoiceNumber: true,
      invoiceDate: true,
      location: true,
      note: true,
      createdAt: true,
    },
    populate: { locations: { name: true, city: true } },
  })
  return res.docs as PointsTransaction[]
}

export async function getRedemptions(partnerId: number, locale: Locale): Promise<Redemption[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'redemptions',
    where: { partner: { equals: partnerId } },
    sort: '-createdAt',
    limit: 50,
    depth: 1,
    locale,
    fallbackLocale: 'ar',
    overrideAccess: true,
    select: { reference: true, reward: true, pointsCost: true, status: true, pickupLocation: true, staffNote: true, createdAt: true },
    populate: { rewards: { name: true }, locations: { name: true, city: true } },
  })
  return res.docs as Redemption[]
}

/** Branches, head office and agents a partner can buy from or pick up at. */
export async function getServingOptions(locale: Locale): Promise<{ id: number; label: string }[]> {
  const { getLocations } = await import('../content/queries')
  const locations = await getLocations(locale)
  return locations.filter((l) => l.type !== 'upcoming').map((l) => ({ id: l.id, label: `${l.city} — ${l.name}` }))
}

/** Specialties offered on the sign-up form (from the CMS page that holds it). */
export async function getSignupSpecialties(locale: Locale): Promise<string[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'pages', where: { 'layout.blockType': { equals: 'technicianForm' } }, limit: 1, depth: 0, locale, overrideAccess: false })
  const block = res.docs[0]?.layout?.find((b) => b.blockType === 'technicianForm')
  return block && block.blockType === 'technicianForm' ? (block.specialties ?? []).map((s) => s.label) : []
}

/** Path of the page that holds the sign-up form, so links always point to the right place. */
export async function getSignupPath(): Promise<string> {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'pages', where: { 'layout.blockType': { equals: 'technicianForm' } }, limit: 1, depth: 0, select: { slug: true }, overrideAccess: false })
  const slug = res.docs[0]?.slug
  return slug ? `/${slug === 'home' ? '' : slug}#register` : '/'
}

export async function getPartnerRequests(partnerId: number) {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'quote-requests',
    where: { partner: { equals: partnerId } },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
    // Only what the partner should see: no internal notes, no staff assignment.
    select: { reference: true, partnerRole: true, projectName: true, name: true, city: true, status: true, createdAt: true, rewardEntry: true },
  })
  return res.docs
}

export const getPartnerTypes = cache(async (locale: Locale) => {
  const program = await getProgram(locale)
  return (program.partnerTypes ?? [])
    .filter((t) => t.key)
    .map((t) => ({
      key: t.key as 'painter' | 'contractor' | 'engineering_office',
      enabled: t.enabled ?? true,
      name: t.name,
      description: t.description ?? '',
      benefits: (t.benefits ?? '').split('\n').map((x) => x.trim()).filter(Boolean),
    }))
})
