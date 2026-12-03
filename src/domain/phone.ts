import { toWesternDigits } from './numbers'

/**
 * Phone helpers. We never invent country or area codes: numbers are stored
 * exactly as the business enters them, and only formatting characters are
 * stripped for `tel:` and WhatsApp links.
 */

/** Keeps digits and one leading `+`. Converts Arabic-Indic digits. */
export function normalizePhone(raw: string | null | undefined): string {
  if (!raw) return ''
  const western = toWesternDigits(raw).trim()
  const plus = western.startsWith('+') || western.startsWith('00')
  const digits = western.replace(/\D/g, '').replace(/^00/, '')
  return plus ? `+${digits}` : digits
}

/** Basic plausibility check for a visitor's phone number (7–15 digits, E.164 length). */
export function isPlausiblePhone(raw: string | null | undefined): boolean {
  const digits = normalizePhone(raw).replace('+', '')
  return digits.length >= 7 && digits.length <= 15
}

export function telHref(raw: string | null | undefined): string | null {
  const n = normalizePhone(raw)
  return n ? `tel:${n}` : null
}

/**
 * WhatsApp deep link. wa.me needs an international number without `+`.
 * If the number is not in international form we fall back to a link without
 * a recipient (the visitor picks the chat), rather than guessing a code.
 */
export function whatsappHref(number: string | null | undefined, text?: string): string {
  const n = normalizePhone(number)
  const international = n.startsWith('+') ? n.slice(1) : null
  const query = text ? `?text=${encodeURIComponent(text)}` : ''
  return international ? `https://wa.me/${international}${query}` : `https://wa.me/${query}`
}
