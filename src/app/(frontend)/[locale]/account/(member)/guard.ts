import 'server-only'

import { redirect } from 'next/navigation'

import { localizeHref, type Locale } from '@/i18n/config'
import { getProgram, getSignupPath } from '@/infrastructure/loyalty/queries'
import { getCurrentPartner } from '@/infrastructure/loyalty/session'

/**
 * Every account page calls this itself. Next renders a layout and its page at
 * the same time, so a page must never rely on the layout having checked first.
 */
export async function requirePartner(locale: Locale) {
  const [program, partner] = await Promise.all([getProgram(locale), getCurrentPartner()])
  // Before launch the account area does not exist yet: send visitors to the sign-up form.
  if (!program.visible) redirect(localizeHref(await getSignupPath(), locale))
  if (!partner) redirect(localizeHref('/account/login', locale))
  return { program, partner }
}
