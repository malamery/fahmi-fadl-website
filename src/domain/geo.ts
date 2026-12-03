import { safeWebUrl } from './urls'

export type GeoPoint = { lat: number; lng: number }

const EARTH_RADIUS_KM = 6371

const toRad = (deg: number) => (deg * Math.PI) / 180

/** Great-circle distance in kilometres (haversine formula). */
export function distanceKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

export function isValidPoint(p: Partial<GeoPoint> | null | undefined): p is GeoPoint {
  return (
    !!p &&
    typeof p.lat === 'number' &&
    typeof p.lng === 'number' &&
    Math.abs(p.lat) <= 90 &&
    Math.abs(p.lng) <= 180
  )
}

/** Returns the nearest item that has coordinates, or null if none do. */
export function findNearest<T extends { geo?: Partial<GeoPoint> | null }>(
  origin: GeoPoint,
  items: T[],
): { item: T; km: number } | null {
  let best: { item: T; km: number } | null = null
  for (const item of items) {
    if (!isValidPoint(item.geo)) continue
    const km = distanceKm(origin, item.geo)
    if (!best || km < best.km) best = { item, km }
  }
  return best
}

/** A maps link from coordinates, an explicit URL, or a text query (in that order of preference). */
export function mapsUrl(opts: { url?: string | null; geo?: Partial<GeoPoint> | null; query?: string | null }): string | null {
  const url = safeWebUrl(opts.url)
  if (url) return url
  if (isValidPoint(opts.geo)) return `https://www.google.com/maps/search/?api=1&query=${opts.geo.lat},${opts.geo.lng}`
  if (opts.query) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(opts.query)}`
  return null
}
