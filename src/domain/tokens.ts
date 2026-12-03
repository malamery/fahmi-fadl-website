/**
 * Live facts editors can drop into any CMS text, e.g.
 * "Head office in Seiyun, {branches} branches and {agents} agents."
 * The values come from the database, so the text never goes stale.
 */
export const LIVE_TOKENS = ['branches', 'agents', 'locations', 'families', 'founded', 'years'] as const
export type LiveFacts = Partial<Record<(typeof LIVE_TOKENS)[number], string | number>>

const TOKEN_RE = new RegExp(`\\{(${LIVE_TOKENS.join('|')})\\}`, 'g')

/** Keys that hold identifiers or links rather than reader-facing text. */
const SKIP_KEYS = new Set(['id', 'slug', 'href', 'url', 'blockType', 'blockName', 'filename', 'mimeType'])

export function fillTokens(text: string, facts: LiveFacts): string {
  return text.replace(TOKEN_RE, (match, key: keyof LiveFacts) => {
    const v = facts[key]
    return v === undefined || v === null || v === '' ? match : String(v)
  })
}

/** Returns a copy of `value` with tokens filled in every string, at any depth. */
export function fillTokensDeep<T>(value: T, facts: LiveFacts): T {
  if (typeof value === 'string') return fillTokens(value, facts) as T
  if (Array.isArray(value)) return value.map((v) => fillTokensDeep(v, facts)) as T
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value)) out[k] = SKIP_KEYS.has(k) ? v : fillTokensDeep(v, facts)
    return out as T
  }
  return value
}

export function computeFacts(input: {
  locationTypes: (string | null | undefined)[]
  familyCount: number
  foundedYear?: number | null
  now?: Date
}): LiveFacts {
  const count = (t: string) => input.locationTypes.filter((x) => x === t).length
  const year = (input.now ?? new Date()).getFullYear()
  return {
    branches: count('branch'),
    agents: count('agent'),
    locations: input.locationTypes.filter((t) => t && t !== 'upcoming').length,
    families: input.familyCount,
    founded: input.foundedYear ?? undefined,
    years: input.foundedYear ? year - input.foundedYear : undefined,
  }
}
