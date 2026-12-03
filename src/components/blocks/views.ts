import { mapsUrl } from '@/domain/geo'
import type { Location, ProductFamily, Surface } from '@/payload-types'

/** Serializable view models passed from server to client components. */

export type LocationView = {
  id: number
  slug: string
  name: string
  type: Location['type']
  city: string
  address: string | null
  phones: { number: string; label: string | null }[]
  whatsapp: string | null
  email: string | null
  geo: { lat: number; lng: number } | null
  mapsUrl: string | null
  hours: { days: string; time: string }[]
  notes: string | null
}

export function toLocationView(l: Location): LocationView {
  const geo = l.geo?.lat != null && l.geo?.lng != null ? { lat: l.geo.lat, lng: l.geo.lng } : null
  return {
    id: l.id,
    slug: l.slug,
    name: l.name,
    type: l.type,
    city: l.city,
    address: l.address ?? null,
    phones: (l.phones ?? []).map((p) => ({ number: p.number, label: p.label ?? null })),
    whatsapp: l.whatsapp ?? null,
    email: l.email ?? null,
    geo,
    mapsUrl: l.type === 'upcoming' ? null : mapsUrl({ url: l.mapsUrl, geo, query: l.address ? `${l.address}` : null }),
    hours: (l.hours ?? []).map((h) => ({ days: h.days, time: h.time })),
    notes: l.notes ?? null,
  }
}

export type FamilyView = { id: number; name: string; slug: string; icon: string | null; summary: string | null }

export const toFamilyView = (f: ProductFamily): FamilyView => ({
  id: f.id,
  name: f.name,
  slug: f.slug,
  icon: f.icon ?? null,
  summary: f.summary ?? null,
})

export type SurfaceView = { id: number; label: string; hint: string | null; familyIds: number[] }

export const toSurfaceView = (s: Surface): SurfaceView => ({
  id: s.id,
  label: s.label,
  hint: s.hint ?? null,
  familyIds: (s.families ?? []).map((f) => (typeof f === 'object' ? f.id : f)),
})
