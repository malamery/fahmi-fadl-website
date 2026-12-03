import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'

import { LoginForm } from '@/components/loyalty/account-client'
import { whatsappHref } from '@/domain/phone'
import { isLocale, localizeHref, type Locale } from '@/i18n/config'
import { getSettings, getUi } from '@/infrastructure/content/queries'
import { getProgram, getSignupPath } from '@/infrastructure/loyalty/queries'
import { getCurrentPartner } from '@/infrastructure/loyalty/session'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const ui = await getUi(isLocale(locale) ? locale : 'ar')
  return { title: ui.loyalty.login_title, robots: { index: false, follow: false } }
}

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params
  if (!isLocale(raw)) notFound()
  const locale = raw as Locale
  const [program, ui, settings, partner, signupPath] = await Promise.all([getProgram(locale), getUi(locale), getSettings(locale), getCurrentPartner(), getSignupPath()])
  // Before launch, send visitors to the sign-up form instead of a dead end.
  if (!program.visible) redirect(localizeHref(signupPath, locale))
  if (partner) redirect(localizeHref('/account', locale))

  return (
    <section className="pattern-navy-soft min-h-[70vh] py-12 md:py-20">
      <div className="container-ff grid items-center gap-10 md:grid-cols-[1fr_minmax(0,28rem)]">
        <div className="text-white">
          <span className="accent-bar mb-4" aria-hidden="true" />
          <p className="text-teal">{program.programName}</p>
          <h1 className="mt-2 text-3xl md:text-5xl">{ui.loyalty.login_title}</h1>
          <p className="mt-4 max-w-prose text-lg text-white/85">{ui.loyalty.login_intro}</p>
        </div>
        <div className="card p-6 md:p-8">
          <LoginForm next={localizeHref('/account', locale)} />
          <div className="mt-6 grid gap-3 border-t border-line pt-5 text-sm">
            <p>
              {ui.loyalty.no_account}{' '}
              <a href={localizeHref(signupPath, locale)} className="link-underline font-semibold">
                {ui.loyalty.signup_link}
              </a>
            </p>
            <details>
              <summary className="cursor-pointer font-semibold text-ink-2">{ui.loyalty.forgot}</summary>
              <p className="mt-2 text-ink-2">{program.passwordHelp || ui.loyalty.forgot_default}</p>
              <a className="link-underline mt-2 inline-block font-semibold" href={whatsappHref(settings.whatsapp, settings.whatsappMessage ?? '')} target="_blank" rel="noopener noreferrer">
                {ui.common.whatsapp}
              </a>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}
