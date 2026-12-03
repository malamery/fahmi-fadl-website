import 'server-only'

import type { Payload } from 'payload'

import type { LeadRepository, Logger, NotificationStatus, Notifier, RateLimiter } from '@/application/ports'

/* ------------------------------------------------------------------ */
/* Lead repository (Payload Local API)                                 */
/* ------------------------------------------------------------------ */

export function payloadLeadRepository(payload: Payload): LeadRepository {
  return {
    async createQuote(q) {
      // Route the lead to the location that serves the chosen city, if any.
      const match = await payload.find({
        collection: 'locations',
        where: { and: [{ city: { equals: q.city } }, { type: { not_equals: 'upcoming' } }] },
        limit: 1,
        depth: 0,
        locale: q.locale,
        overrideAccess: true,
      })
      const doc = await payload.create({
        collection: 'quote-requests',
        overrideAccess: true,
        data: {
          reference: q.reference,
          name: q.name,
          phone: q.phone,
          email: q.email,
          city: q.city,
          projectType: q.projectType,
          preferredChannel: q.preferredChannel,
          items: q.items.map((i) => ({ family: i.familyId ?? null, label: i.label })),
          details: q.details,
          notes: q.notes,
          location: q.locationId ?? match.docs[0]?.id ?? null,
          sourcePath: q.sourcePath,
          customerType: q.customerType,
          utmSource: q.utmSource,
          utmMedium: q.utmMedium,
          utmCampaign: q.utmCampaign,
          locale: q.locale,
          ipHash: q.ipHash,
          ...(q.referredBy ? { partner: q.referredBy, partnerRole: 'referral' as const } : {}),
          status: 'new',
          notification: 'pending',
        },
      })
      return { id: doc.id }
    },
    async setNotificationStatus(collection, id, status) {
      await payload.update({ collection, id, overrideAccess: true, data: { notification: status } })
    },
  }
}

/* ------------------------------------------------------------------ */
/* Notifier (email through Payload's configured adapter, e.g. Resend)  */
/* ------------------------------------------------------------------ */

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

function table(rows: [string, string | undefined | null][]): string {
  const body = rows
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><th style="text-align:start;padding:6px 12px;background:#F5F7F7;white-space:nowrap">${escapeHtml(k)}</th><td style="padding:6px 12px;white-space:pre-wrap">${escapeHtml(String(v))}</td></tr>`,
    )
    .join('')
  return `<table dir="rtl" style="border-collapse:collapse;font-family:Tahoma,Arial,sans-serif;font-size:14px;border:1px solid #E1E5E6">${body}</table>`
}

export function emailChannel(payload: Payload, logger: Logger) {
  async function recipients(locationCity?: string): Promise<string[]> {
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
    const list = new Set<string>((settings.leadRecipients ?? []).map((r) => r.email))
    if (process.env.LEADS_NOTIFY_TO) process.env.LEADS_NOTIFY_TO.split(',').forEach((e) => e.trim() && list.add(e.trim()))
    if (locationCity) {
      const locs = await payload.find({
        collection: 'locations',
        where: { and: [{ city: { equals: locationCity } }, { notifyLeads: { equals: true } }] },
        depth: 0,
        overrideAccess: true,
      })
      locs.docs.forEach((l) => l.email && list.add(l.email))
    }
    return [...list]
  }

  async function send(to: string[], subject: string, html: string): Promise<NotificationStatus> {
    if (!process.env.RESEND_API_KEY || to.length === 0) return 'skipped'
    try {
      await payload.sendEmail({ to, subject, html })
      return 'sent'
    } catch (err) {
      logger.error('email send failed', err)
      return 'failed'
    }
  }

  const adminUrl = (collection: string, id: string | number) =>
    `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/admin/collections/${collection}/${id}`

  return { recipients, send, adminUrl, table, escapeHtml }
}

export function payloadEmailNotifier(payload: Payload, logger: Logger): Notifier {
  const { recipients, send, adminUrl } = emailChannel(payload, logger)
  return {
    async notifyNewQuote(q) {
      const to = await recipients(q.city)
      const html = `
        <h2 style="font-family:Tahoma,Arial,sans-serif;color:#121328">طلب عرض سعر جديد — ${escapeHtml(q.reference)}</h2>
        ${table([
          ['الاسم', q.name],
          ['الجوال', q.phone],
          ['البريد', q.email],
          ['المدينة', q.city],
          ['نوع المشروع', q.projectType],
          ['التواصل المفضل', q.preferredChannel],
          ['العائلات', q.items.map((i) => i.label).join('، ')],
          ['الأصناف والكميات', q.details],
          ['ملاحظات', q.notes],
        ])}
        <p><a href="${adminUrl('quote-requests', q.id)}">فتح الطلب في لوحة التحكم</a></p>`
      return send(to, `طلب عرض سعر جديد ${q.reference} — ${q.city}`, html)
    },
  }
}

/* ------------------------------------------------------------------ */
/* Rate limiter (sliding window stored in Postgres)                     */
/* ------------------------------------------------------------------ */

export function payloadRateLimiter(payload: Payload): RateLimiter {
  return {
    async allow(key, limit, windowMs) {
      const since = new Date(Date.now() - windowMs).toISOString()
      const { totalDocs } = await payload.count({
        collection: 'rate-limits',
        where: { and: [{ key: { equals: key } }, { createdAt: { greater_than: since } }] },
        overrideAccess: true,
      })
      if (totalDocs >= limit) return false
      await payload.create({ collection: 'rate-limits', data: { key }, overrideAccess: true })
      // Opportunistic cleanup of entries older than a day.
      if (Math.random() < 0.05) {
        await payload
          .delete({
            collection: 'rate-limits',
            where: { createdAt: { less_than: new Date(Date.now() - 86_400_000).toISOString() } },
            overrideAccess: true,
          })
          .catch(() => undefined)
      }
      return true
    },
  }
}

export function payloadLogger(payload: Payload): Logger {
  return {
    error: (msg, meta) => payload.logger.error({ err: meta }, msg),
    info: (msg, meta) => payload.logger.info({ meta }, msg),
  }
}
