import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { logoutPartnerAction } from '@/app/(frontend)/loyalty-actions'
import { AccountNav } from '@/components/loyalty/account-client'
import { interpolate } from '@/domain/numbers'
import { isLocale, localizeHref, type Locale } from '@/i18n/config'
import { getUi } from '@/infrastructure/content/queries'

import { requirePartner } from './guard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function MemberLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const [{ program, partner }, ui] = await Promise.all([requirePartner(locale), getUi(locale)])

  return (
    <div className="bg-surface pb-16">
      {program.preview && (
        <div className="bg-accent/15 py-2 text-center text-sm font-semibold" role="note">
          {ui.loyalty.preview_note}
        </div>
      )}
      <div className="border-b border-line bg-bg">
        <div className="container-ff pt-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-teal">{program.programName}</p>
              <h1 className="mt-1 text-2xl md:text-3xl">{interpolate(ui.account.hello, { name: partner.name.split(' ')[0] })}</h1>
            </div>
            <form action={logoutPartnerAction.bind(null, locale)}>
              <button type="submit" className="btn btn-outline min-h-10 px-4 text-sm">
                {ui.account.logout}
              </button>
            </form>
          </div>
          <div className="mt-6">
            <AccountNav />
          </div>
        </div>
      </div>
      <div className="container-ff pt-8">{children}</div>
    </div>
  )
}
