import type { Metadata } from 'next'

import { CancelRequestButton } from '@/components/loyalty/account-client'
import { ActivityList } from '@/components/loyalty/account-views'
import { formatDate, formatNumber } from '@/components/loyalty/format'
import type { Locale } from '@/i18n/config'
import type { UiStrings } from '@/i18n/ui-defaults'
import { getUi } from '@/infrastructure/content/queries'
import { getActivity, getRedemptions } from '@/infrastructure/loyalty/queries'

import { requirePartner } from '../guard'

export const metadata: Metadata = { robots: { index: false, follow: false } }

const STATUS_STYLE: Record<string, string> = {
  requested: 'bg-accent/20',
  approved: 'bg-teal-soft',
  ready: 'bg-teal text-navy',
  fulfilled: 'bg-surface',
  rejected: 'bg-line',
  cancelled: 'bg-line',
}

export default async function ActivityPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const { partner } = await requirePartner(locale)
  const [ui, activity, requests] = await Promise.all([getUi(locale), getActivity(partner.id, locale, 100), getRedemptions(partner.id, locale)])
  const a = ui.account

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="card p-6">
        <h2 className="text-xl">{a.tab_activity}</h2>
        <ActivityList items={activity} ui={ui} locale={locale} />
      </section>
      <section className="card content-start p-6">
        <h2 className="text-xl">{a.requests_title}</h2>
        {requests.length === 0 ? (
          <p className="py-6 text-center text-ink-2">{a.activity_empty}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {requests.map((r) => (
              <li key={r.id} className="grid gap-1 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{typeof r.reward === 'object' ? r.reward.name : ''}</p>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[r.status] ?? 'bg-line'}`}>
                    {a[`status_${r.status}` as keyof UiStrings['account']]}
                  </span>
                </div>
                <p className="num text-sm text-ink-2">
                  {[r.reference, formatDate(r.createdAt, locale), `${formatNumber(r.pointsCost, locale)} ${ui.loyalty.points_short}`, typeof r.pickupLocation === 'object' && r.pickupLocation ? r.pickupLocation.city : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                {r.staffNote && <p className="text-sm">{r.staffNote}</p>}
                {r.status === 'requested' && (
                  <div>
                    <CancelRequestButton id={r.id} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
