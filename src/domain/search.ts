import { toWesternDigits } from './numbers'

/**
 * Normalises Arabic text for forgiving search: strips diacritics and tatweel,
 * unifies alef/hamza forms, ta marbuta → ha, alef maqsura → ya, lower-cases Latin.
 */
export function normalizeForSearch(input: string): string {
  return toWesternDigits(input)
    .normalize('NFKC')
    .replace(/[ً-ٰٟـ]/g, '') // harakat, superscript alef, tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

export type SearchEntry = {
  id: string
  title: string
  href: string
  group: 'family' | 'product' | 'article' | 'page' | 'location'
  text?: string
}

/** Ranks entries: title prefix > title contains > body contains. All query words must match. */
export function searchEntries(entries: SearchEntry[], query: string, limit = 12): SearchEntry[] {
  const q = normalizeForSearch(query)
  if (!q) return []
  const words = q.split(' ')
  const scored: { entry: SearchEntry; score: number }[] = []
  for (const entry of entries) {
    const title = normalizeForSearch(entry.title)
    const hay = `${title} ${normalizeForSearch(entry.text ?? '')}`
    if (!words.every((w) => hay.includes(w))) continue
    const score = title.startsWith(q) ? 3 : title.includes(q) ? 2 : 1
    scored.push({ entry, score })
  }
  return scored
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, 'ar'))
    .slice(0, limit)
    .map((s) => s.entry)
}
