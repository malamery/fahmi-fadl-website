import QRCode from 'qrcode'

import { CopyButton, ShareButton } from '@/components/ui/client'
import { availablePoints, tierProgress } from '@/domain/loyalty'
import { interpolate } from '@/domain/numbers'
import { localizeHref, type Locale } from '@/i18n/config'
import type { UiStrings } from '@/i18n/ui-defaults'
import type { Program } from '@/infrastructure/loyalty/queries'
import type { Partner, PointsTransaction } from '@/payload-types'

import { formatDate, formatNumber } from './format'
import { TIER_STYLES } from './ProgramSection'

export async function MemberCard({ partner, program, ui, locale }: { partner: Partner; program: Program; ui: UiStrings; locale: string }) {
  const code = partner.memberCode ?? ''
  const qr = code ? await QRCode.toString(code, { type: 'svg', margin: 0, color: { dark: '#121328', light: '#ffffff' } }) : ''
  const tier = program.tierList.find((t) => t.key === partner.tierKey)
  const style = TIER_STYLES[tier?.color ?? 'navy'] ?? TIER_STYLES.navy
  return (
    <section aria-label={ui.account.member_code} className={`relative overflow-hidden rounded-panel bg-gradient-to-br p-6 shadow-lg ${style}`}>
      <div className="pattern-navy pointer-events-none absolute inset-0 opacity-10" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm opacity-80">{program.programName}</p>
          <p className="mt-1 text-xl font-bold">{partner.name}</p>
          {tier && <p className="mt-1 inline-block rounded-full bg-white/20 px-3 py-0.5 text-sm font-semibold">{tier.name}</p>}
        </div>
        {qr && <div className="w-24 shrink-0 rounded-card bg-white p-2" role="img" aria-label={`QR ${code}`} dangerouslySetInnerHTML={{ __html: qr }} />}
      </div>
      <div className="relative mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider opacity-80">{ui.account.member_code}</p>
          <p className="num text-2xl font-semibold tracking-[0.2em]" dir="ltr">
            {code}
          </p>
        </div>
        <CopyButton text={code} className="btn min-h-10 border border-current/30 bg-white/15 px-4 text-sm" />
      </div>
      <p className="relative mt-4 text-sm opacity-90">{ui.account.show_at_counter}</p>
    </section>
  )
}

export function BalanceCard({ partner, program, ui, locale }: { partner: Partner; program: Program; ui: UiStrings; locale: string }) {
  const a = ui.account
  const available = availablePoints(partner.balance ?? 0, partner.heldPoints ?? 0)
  const progress = tierProgress(partner.lifetimePoints ?? 0, program.tierList)
  const rows = [
    { label: a.pending_points, value: partner.pendingPoints ?? 0 },
    { label: a.held_points, value: partner.heldPoints ?? 0 },
    { label: a.lifetime, value: partner.lifetimePoints ?? 0 },
  ]
  return (
    <section className="card p-6">
      <p className="text-ink-2">{a.available}</p>
      <p className="num mt-1 text-5xl font-semibold text-ink">
        {formatNumber(available, locale)} <span className="text-lg text-ink-2">{ui.loyalty.points_short}</span>
      </p>
      <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-center">
        {rows.map((r) => (
          <div key={r.label}>
            <dt className="text-xs text-ink-2">{r.label}</dt>
            <dd className="num mt-1 text-lg font-semibold">{formatNumber(r.value, locale)}</dd>
          </div>
        ))}
      </dl>
      {program.tierList.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">{progress.current?.name ?? '—'}</span>
            {progress.next && <span className="text-ink-2">{progress.next.name}</span>}
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} aria-label={a.tier}>
            <div className="h-full rounded-full bg-teal transition-[width]" style={{ width: `${progress.percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-ink-2">
            {progress.next ? interpolate(a.next_tier, { points: formatNumber(progress.remaining, locale), tier: progress.next.name }) : a.top_tier}
          </p>
        </div>
      )}
    </section>
  )
}

const KIND_KEY: Record<string, keyof UiStrings['account']> = {
  purchase: 'kind_purchase',
  signup: 'kind_signup',
  referral: 'kind_referral',
  bonus: 'kind_bonus',
  adjustment: 'kind_adjustment',
  redemption: 'kind_redemption',
  reversal: 'kind_reversal',
}

export function ActivityList({ items, ui, locale }: { items: PointsTransaction[]; ui: UiStrings; locale: string }) {
  const a = ui.account
  if (!items.length) return <p className="py-6 text-center text-ink-2">{a.activity_empty}</p>
  return (
    <ul className="divide-y divide-line">
      {items.map((tx) => {
        const pts = tx.points ?? 0
        const location = typeof tx.location === 'object' && tx.location ? tx.location.city : null
        const tone = tx.status === 'rejected' ? 'text-ink-2 line-through decoration-1' : tx.status === 'pending' ? 'text-ink-2' : pts < 0 ? 'text-ink' : 'text-link'
        return (
          <li key={tx.id} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="font-semibold">
                {a[KIND_KEY[tx.kind] ?? 'kind_bonus']}
                {tx.status === 'pending' && <span className="ms-2 rounded-full bg-accent/20 px-2 py-0.5 text-xs">{a.tx_pending}</span>}
                {tx.status === 'rejected' && <span className="ms-2 rounded-full bg-line px-2 py-0.5 text-xs">{a.tx_rejected}</span>}
              </p>
              <p className="truncate text-sm text-ink-2">
                {[formatDate(tx.createdAt, locale), location, tx.invoiceNumber && `#${tx.invoiceNumber}`, tx.note].filter(Boolean).join(' · ')}
              </p>
            </div>
            <p className={`num shrink-0 text-lg font-semibold ${tone}`} dir="ltr">
              {pts > 0 ? '+' : ''}
              {formatNumber(pts, locale)}
            </p>
          </li>
        )
      })}
    </ul>
  )
}

export function InviteCard({ code, signupPath, siteUrl, ui, locale }: { code: string; signupPath: string; siteUrl: string; ui: UiStrings; locale: Locale }) {
  const path = `${signupPath.split('#')[0]}?ref=${encodeURIComponent(code)}#register`
  const text = interpolate(ui.account.invite_message, { code })
  return (
    <section className="card p-6">
      <h2 className="text-lg">{ui.account.invite_title}</h2>
      <p className="mt-2 text-ink-2">{ui.account.invite_body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <ShareButton path={path} title={text} />
        <CopyButton text={`${text}\n${siteUrl}${localizeHref(path, locale)}`} />
      </div>
    </section>
  )
}
