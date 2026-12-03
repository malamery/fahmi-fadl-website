import type { Metadata } from 'next'

import { OrderForm, ReferForm } from '@/components/loyalty/account-client'
import { formatDate } from '@/components/loyalty/format'
import { CopyButton, ShareButton } from '@/components/ui/client'
import { interpolate } from '@/domain/numbers'
import { localizeHref, type Locale } from '@/i18n/config'
import type { UiStrings } from '@/i18n/ui-defaults'
import { getFamilies, getLocations, getUi } from '@/infrastructure/content/queries'
import { siteUrl } from '@/infrastructure/content/seo'
import { getPartnerRequests, getProgram } from '@/infrastructure/loyalty/queries'
import { getPayloadClient } from '@/infrastructure/payload'

import { requirePartner } from '../guard'

export const metadata: Metadata = { robots: { index: false, follow: false } }

const STATUS_STYLE: Record<string, string> = {
  new: 'bg-accent/20',
  contacted: 'bg-teal-soft',
  quoted: 'bg-teal-soft',
  won: 'bg-teal text-navy',
  lost: 'bg-line',
  spam: 'bg-line',
}

/** Project types offered on the public quote form, so both forms stay in sync. */
async function getProjectTypes(locale: Locale): Promise<string[]> {
  const payload = await getPayloadClient()
  const res = await payload.find({ collection: 'pages', where: { 'layout.blockType': { equals: 'quoteForm' } }, limit: 1, depth: 0, locale, overrideAccess: false })
  const block = res.docs[0]?.layout?.find((b) => b.blockType === 'quoteForm')
  return block && block.blockType === 'quoteForm' ? (block.projectTypes ?? []).map((p) => p.label) : []
}

export default async function OrdersPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const { partner } = await requirePartner(locale)
  const [ui, program, families, locations, requests, projectTypes] = await Promise.all([
    getUi(locale),
    getProgram(locale),
    getFamilies(locale),
    getLocations(locale),
    getPartnerRequests(partner.id),
    getProjectTypes(locale),
  ])
  const p = ui.partner
  const active = partner.status === 'active'
  const cities = Array.from(new Set(locations.filter((l) => l.type !== 'upcoming').map((l) => l.city)))
  const referral = program.rules?.customerReferral
  const linkPath = `/quote?p=${encodeURIComponent(partner.memberCode ?? '')}`

  if (!active) {
    return (
      <section className="card border-s-4 border-s-accent p-6" role="status">
        <h2 className="text-xl">{ui.account.pending_title}</h2>
        <p className="mt-2 text-ink-2">{ui.account.pending_body}</p>
      </section>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-6">
        <section className="card p-6" aria-labelledby="order-title">
          <h2 id="order-title" className="text-xl">{p.order_title}</h2>
          <p className="mt-1 text-ink-2">{p.order_intro}</p>
          <div className="mt-5">
            <OrderForm families={families.map((f) => ({ id: f.id, name: f.name }))} projectTypes={projectTypes} cities={cities} defaultCity={partner.city} />
          </div>
        </section>
        {referral?.enabled !== false && (
          <section className="card p-6" aria-labelledby="refer-title">
            <h2 id="refer-title" className="text-xl">{p.refer_title}</h2>
            <p className="mt-1 text-ink-2">{p.refer_intro}</p>
            <div className="mt-5">
              <ReferForm cities={cities} projectTypes={projectTypes} />
            </div>
          </section>
        )}
      </div>

      <div className="grid content-start gap-6">
        {referral?.enabled !== false && partner.memberCode && (
          <section className="pattern-navy-soft overflow-hidden rounded-panel p-6 text-white">
            <h2 className="text-lg">{p.link_title}</h2>
            <p className="mt-2 text-white/85">{interpolate(p.link_body, { days: referral?.attributionDays ?? 30 })}</p>
            <p className="num mt-4 break-all rounded-card bg-white/10 p-3 text-sm" dir="ltr">
              {siteUrl()}
              {localizeHref(linkPath, locale)}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ShareButton path={linkPath} title={p.link_message} className="btn btn-accent text-sm" />
              <CopyButton text={`${p.link_message}\n${siteUrl()}${localizeHref(linkPath, locale)}`} className="btn btn-ghost-light text-sm" />
            </div>
          </section>
        )}
        <section className="card p-6">
          <h2 className="text-xl">{p.list_title}</h2>
          {requests.length === 0 ? (
            <p className="py-6 text-center text-ink-2">{p.list_empty}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line">
              {requests.map((r) => (
                <li key={r.id} className="grid gap-1 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">
                      {r.partnerRole === 'referral' ? `${p.role_referral}: ${r.name}` : r.projectName || p.role_own}
                    </p>
                    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[r.status] ?? 'bg-line'}`}>
                      {p[`qstatus_${r.status === 'spam' ? 'lost' : r.status}` as keyof UiStrings['partner']]}
                    </span>
                  </div>
                  <p className="num text-sm text-ink-2">{[r.reference, r.city, formatDate(r.createdAt, locale)].filter(Boolean).join(' · ')}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
