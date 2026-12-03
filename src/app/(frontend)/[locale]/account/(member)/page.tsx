import type { Metadata } from 'next'

import { ClaimForm } from '@/components/loyalty/account-client'
import { ActivityList, BalanceCard, InviteCard, MemberCard } from '@/components/loyalty/account-views'
import type { Locale } from '@/i18n/config'
import { localizeHref } from '@/i18n/config'
import { getUi } from '@/infrastructure/content/queries'
import { siteUrl } from '@/infrastructure/content/seo'
import { getActivity, getProgram, getServingOptions, getSignupPath } from '@/infrastructure/loyalty/queries'

import { requirePartner } from './guard'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function AccountOverview({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const { partner } = await requirePartner(locale)
  const [program, ui, activity, branches, signupPath] = await Promise.all([
    getProgram(locale),
    getUi(locale),
    getActivity(partner.id, locale, 6),
    getServingOptions(locale),
    getSignupPath(),
  ])
  const a = ui.account
  const active = partner.status === 'active'
  const branchId = typeof partner.branch === 'object' ? partner.branch?.id : partner.branch

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="grid content-start gap-6">
        <MemberCard partner={partner} program={program} ui={ui} locale={locale} />
        {active && <BalanceCard partner={partner} program={program} ui={ui} locale={locale} />}
        {active && partner.memberCode && <InviteCard code={partner.memberCode} signupPath={signupPath} siteUrl={siteUrl()} ui={ui} locale={locale} />}
      </div>

      <div className="grid content-start gap-6">
        {!active && (
          <section className="card border-s-4 border-s-accent p-6" role="status">
            <h2 className="text-xl">{a.pending_title}</h2>
            <p className="mt-2 text-ink-2">{a.pending_body}</p>
          </section>
        )}
        {active && program.rules?.allowClaims !== false && (
          <section className="card p-6" aria-labelledby="claim-title">
            <h2 id="claim-title" className="text-xl">{a.claim_title}</h2>
            <p className="mt-1 text-ink-2">{a.claim_intro}</p>
            <div className="mt-5">
              <ClaimForm
                branches={branches}
                basis={program.rules?.basis ?? 'amount'}
                currency={program.rules?.currencyLabel}
                requireReceipt={Boolean(program.rules?.requireReceipt)}
                defaultBranch={branchId ?? null}
              />
            </div>
          </section>
        )}
        {active && (
          <section className="card p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl">{a.tab_activity}</h2>
              <a href={localizeHref('/account/activity', locale)} className="link-underline text-sm font-semibold">
                {ui.common.readMore}
              </a>
            </div>
            <ActivityList items={activity} ui={ui} locale={locale} />
          </section>
        )}
      </div>
    </div>
  )
}
