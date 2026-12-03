import { parseDecimal, round } from './numbers'

/**
 * Paint quantity estimate.
 *
 * litres = (area − openings) × coats ÷ coverage
 *
 * Coverage (m² per litre per coat) has NO default on purpose: it must come
 * from the manufacturer's data sheet for the exact product.
 */
export type CalculatorInput = {
  area: string
  coats: string | number
  openings?: string
  coverage: string
}

export type CalculatorError =
  | 'area_required'
  | 'area_invalid'
  | 'coats_invalid'
  | 'openings_invalid'
  | 'openings_too_large'
  | 'coverage_required'
  | 'coverage_invalid'

export type CalculatorResult =
  | { ok: true; litres: number; netArea: number; coats: number }
  | { ok: false; errors: CalculatorError[] }

export const MAX_COATS = 6

export function estimateLitres(input: CalculatorInput): CalculatorResult {
  const errors: CalculatorError[] = []

  const area = parseDecimal(input.area)
  if (input.area == null || String(input.area).trim() === '') errors.push('area_required')
  else if (area == null || area <= 0) errors.push('area_invalid')

  const coats = typeof input.coats === 'number' ? input.coats : parseDecimal(input.coats)
  if (coats == null || !Number.isInteger(coats) || coats < 1 || coats > MAX_COATS) {
    errors.push('coats_invalid')
  }

  let openings = 0
  if (input.openings != null && String(input.openings).trim() !== '') {
    const parsed = parseDecimal(input.openings)
    if (parsed == null || parsed < 0) errors.push('openings_invalid')
    else openings = parsed
  }

  const coverage = parseDecimal(input.coverage)
  if (input.coverage == null || String(input.coverage).trim() === '') {
    errors.push('coverage_required')
  } else if (coverage == null || coverage <= 0) {
    errors.push('coverage_invalid')
  }

  if (area != null && area > 0 && openings >= area) errors.push('openings_too_large')

  if (errors.length > 0 || area == null || coats == null || coverage == null) {
    return { ok: false, errors }
  }

  const netArea = area - openings
  const litres = (netArea * coats) / coverage
  return { ok: true, litres: round(litres, 1), netArea: round(netArea, 2), coats }
}
