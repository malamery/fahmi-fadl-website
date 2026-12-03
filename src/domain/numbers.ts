/**
 * Number parsing that accepts Western (0-9), Arabic-Indic (٠-٩) and
 * Extended Arabic-Indic (۰-۹) digits, plus the Arabic decimal separator (٫).
 * Pure and framework-free.
 */
const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩'
const EXTENDED_ARABIC_INDIC = '۰۱۲۳۴۵۶۷۸۹'

export function toWesternDigits(input: string): string {
  let out = ''
  for (const ch of input) {
    const a = ARABIC_INDIC.indexOf(ch)
    if (a >= 0) {
      out += String(a)
      continue
    }
    const e = EXTENDED_ARABIC_INDIC.indexOf(ch)
    out += e >= 0 ? String(e) : ch
  }
  return out
}

/** Parses a user-typed decimal. Returns `null` for empty or invalid input. */
export function parseDecimal(raw: string | null | undefined): number | null {
  if (raw == null) return null
  const normalised = toWesternDigits(String(raw))
    .trim()
    .replace(/[٫,]/g, '.')
    .replace(/\s+/g, '')
  if (normalised === '') return null
  if (!/^\d*\.?\d+$|^\d+\.$/.test(normalised)) return null
  const value = Number(normalised)
  return Number.isFinite(value) ? value : null
}

/** Rounds to `places` decimals, avoiding binary float artefacts such as 1.005. */
export function round(value: number, places = 1): number {
  const f = 10 ** places
  return Math.round((value + Number.EPSILON) * f) / f
}

/** Simple `{token}` interpolation used by CMS-managed microcopy. */
export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  )
}
