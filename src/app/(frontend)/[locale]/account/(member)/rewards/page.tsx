import type { Metadata } from 'next'

import { RedeemButton } from '@/components/loyalty/account-client'
import { formatNumber } from '@/components/loyalty/format'
import { CmsImage } from '@/components/ui/CmsImage'
import { availablePoints, checkReward } from '@/domain/loyalty'
import { interpolate } from '@/domain/numbers'
import type { Locale } from '@/i18n/config'
import { getUi } from '@/infrastructure/content/queries'
import { getProgram, getRewards, getServingOptions } from '@/infrastructure/loyalty/queries'

import { requirePartner } from '../guard'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function RewardsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const { partner } = await requirePartner(locale)
  const [program, ui, rewards, branches] = await Promise.all([getProgram(locale), getUi(locale), getRewards(locale), getServingOptions(locale)])
  const a = ui.account
  const available = availablePoints(partner.balance ?? 0, partner.heldPoints ?? 0)
  const active = partner.status === 'active'
  const branchId = typeof partner.branch === 'object' ? partner.branch?.id : partner.branch

  return (
    <div>
      <p className="mb-6 text-lg">
        {a.available}: <strong className="num text-2xl">{formatNumber(available, locale)}</strong> {ui.loyalty.points_short}
      </p>
      {rewards.length === 0 ? (
        <p className="card p-10 text-center text-ink-2">{a.rewards_empty}</p>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rewards.map((r) => {
            const check = checkReward(r, { available, lifetime: partner.lifetimePoints ?? 0 }, program.tierList)
            const tierName = program.tierList.find((t) => t.key === r.minTier)?.name ?? r.minTier ?? ''
            const disabled = !active
              ? a.pending_title
              : check.ok
                ? null
                : check.reason === 'insufficient_points'
                  ? interpolate(a.need_more, { points: formatNumber(r.pointsCost - available, locale) })
                  : check.reason === 'tier_locked'
                    ? interpolate(a.tier_locked, { tier: tierName })
                    : a.out_of_stock
            const pct = Math.min(100, Math.round((available / r.pointsCost) * 100))
            return (
              <li key={r.id} className="card flex flex-col overflow-hidden">
                <div className="aspect-[16/10] bg-surface">
                  {typeof r.image === 'object' && r.image ? (
                    <CmsImage media={r.image} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="h-full w-full object-cover" />
                  ) : (
                    <div className="pattern-teal h-full w-full opacity-60" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg">{r.name}</h2>
                  {r.description && <p className="mt-1 text-sm text-ink-2">{r.description}</p>}
                  <p className="num mt-4 text-2xl font-semibold">
                    {formatNumber(r.pointsCost, locale)} <span className="text-sm text-ink-2">{ui.loyalty.points_short}</span>
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                    <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-auto pt-5">
                    <RedeemButton rewardId={r.id} rewardName={r.name} branches={branches} defaultBranch={branchId ?? null} disabledLabel={disabled} />
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
