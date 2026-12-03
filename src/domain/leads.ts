import { z } from 'zod'

import { isPlausiblePhone, normalizePhone } from './phone'

/**
 * Lead schemas shared by the quote wizard (client), the server action and
 * the tests. Error messages are *codes*; the UI maps them to CMS microcopy.
 */
export const PREFERRED_CHANNELS = ['whatsapp', 'call', 'email'] as const
export type PreferredChannel = (typeof PREFERRED_CHANNELS)[number]
export const CUSTOMER_TYPES = ['contractor', 'engineering_office', 'individual', 'painter'] as const
export type CustomerType = (typeof CUSTOMER_TYPES)[number]

/** Campaign tags are free text from the URL: keep them short and drop empties. */
const utmTag = z
  .string()
  .trim()
  .max(100, 'too_long')
  .optional()
  .transform((v) => (v ? v : undefined))

const trimmed = (max: number) => z.string().trim().max(max, 'too_long')

const phone = z
  .string()
  .trim()
  .min(1, 'required')
  .max(32, 'too_long')
  .refine(isPlausiblePhone, 'invalid_phone')
  .transform(normalizePhone)

const optionalEmail = z
  .string()
  .trim()
  .max(160, 'too_long')
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => v === undefined || z.email().safeParse(v).success, 'invalid_email')

export const quoteItemSchema = z.object({
  familyId: z.coerce.number().int().positive().optional(),
  label: trimmed(160).min(1, 'required'),
})

export const quoteRequestSchema = z
  .object({
    items: z.array(quoteItemSchema).max(30, 'too_many'),
    details: trimmed(2000).default(''),
    projectType: trimmed(120).min(1, 'required'),
    city: trimmed(120).min(1, 'required'),
    locationId: z.coerce.number().int().positive().optional(),
    name: trimmed(120).min(2, 'required'),
    phone,
    email: optionalEmail,
    preferredChannel: z.enum(PREFERRED_CHANNELS).default('whatsapp'),
    notes: trimmed(2000).default(''),
    locale: z.enum(['ar', 'en']).default('ar'),
    sourcePath: trimmed(300).default('/'),
    customerType: z.enum(CUSTOMER_TYPES).optional(),
    utmSource: utmTag,
    utmMedium: utmTag,
    utmCampaign: utmTag,
    /** Honeypot: must stay empty. */
    website: z.string().max(0, 'spam').default(''),
  })
  .refine((v) => v.items.length > 0 || v.details.length > 0, {
    message: 'items_required',
    path: ['items'],
  })

export type QuoteRequestInput = z.input<typeof quoteRequestSchema>
export type QuoteRequest = z.output<typeof quoteRequestSchema>

/** Maps Zod issues to `{ field: code }` (first issue per field). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '_form')
    if (!out[key]) out[key] = issue.message
  }
  return out
}

/** Human-friendly reference such as `Q-261202-7KX3`. `random` is injectable for tests. */
export function makeReference(prefix: 'Q' | 'T' | 'P' | 'R', date: Date, random: () => number = Math.random): string {
  const yy = String(date.getUTCFullYear()).slice(-2)
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O/1/I
  let suffix = ''
  for (let i = 0; i < 4; i++) suffix += alphabet[Math.floor(random() * alphabet.length)]
  return `${prefix}-${yy}${mm}${dd}-${suffix}`
}

/** Plain-text summary used in the WhatsApp handoff and the notification email. */
export function summarizeQuote(q: QuoteRequest, reference: string, labels: Record<string, string>): string {
  const lines = [
    `${labels.reference}: ${reference}`,
    `${labels.name}: ${q.name}`,
    `${labels.city}: ${q.city}`,
    `${labels.projectType}: ${q.projectType}`,
  ]
  if (q.items.length) lines.push(`${labels.items}: ${q.items.map((i) => i.label).join('، ')}`)
  if (q.details) lines.push(`${labels.details}: ${q.details}`)
  return lines.join('\n')
}
