'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import type { Result } from '@/application/loyalty'
import { RECEIPT_MAX_BYTES } from '@/application/loyalty'
import { localizeHref, isLocale, type Locale } from '@/i18n/config'
import { getLoyaltyUseCases } from '@/infrastructure/container'
import { endPartnerSession, getCurrentPartner, setPartnerSession } from '@/infrastructure/loyalty/session'

import { requestMeta } from './actions'

/**
 * Partner-facing server actions. Every action re-reads the session on the
 * server; nothing the browser sends can choose which partner is affected.
 */

const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v)
const bad = { ok: false as const, error: 'validation' as const, fieldErrors: { _form: 'required' } }
const current = async () => (await getCurrentPartner())?.id ?? null
const refresh = () => revalidatePath('/[locale]/account', 'layout')

export async function registerPartnerAction(input: unknown): Promise<Result<{ memberCode: string }>> {
  if (!isObject(input)) return bad
  const { register } = await getLoyaltyUseCases()
  return register(input, await requestMeta())
}

export async function loginPartnerAction(input: unknown): Promise<Result> {
  if (!isObject(input)) return bad
  const { login } = await getLoyaltyUseCases()
  const res = await login(input, await requestMeta())
  if (!res.ok) return res
  await setPartnerSession(res.token, res.expiresIn)
  return { ok: true }
}

export async function logoutPartnerAction(locale: string) {
  await endPartnerSession()
  redirect(localizeHref('/account/login', isLocale(locale) ? (locale as Locale) : 'ar'))
}

export async function submitClaimAction(form: FormData): Promise<Result<{ reference: string }>> {
  if (!(form instanceof FormData)) return bad
  const file = form.get('receipt')
  let receipt
  if (file instanceof File && file.size > 0) {
    if (file.size > RECEIPT_MAX_BYTES) return { ok: false, error: 'validation', fieldErrors: { receipt: 'file_too_large' } }
    receipt = { data: Buffer.from(await file.arrayBuffer()), mimetype: file.type, name: file.name, size: file.size }
  }
  const str = (k: string) => {
    const v = form.get(k)
    return typeof v === 'string' ? v : undefined
  }
  const { submitClaim } = await getLoyaltyUseCases()
  const res = await submitClaim(
    await current(),
    {
      invoiceNumber: str('invoiceNumber') ?? '',
      invoiceDate: str('invoiceDate') ?? '',
      locationId: str('locationId'),
      amount: str('amount'),
      litres: str('litres'),
      note: str('note'),
    },
    receipt,
    await requestMeta(),
  )
  if (res.ok) refresh()
  return res
}

export async function redeemAction(input: unknown): Promise<Result<{ reference: string }>> {
  if (!isObject(input)) return bad
  const { redeem } = await getLoyaltyUseCases()
  const res = await redeem(await current(), input)
  if (res.ok) refresh()
  return res
}

export async function cancelRedemptionAction(id: unknown): Promise<Result> {
  const { cancelRedemption } = await getLoyaltyUseCases()
  const res = await cancelRedemption(await current(), id)
  if (res.ok) refresh()
  return res
}

export async function updateProfileAction(input: unknown): Promise<Result> {
  if (!isObject(input)) return bad
  const { updateProfile } = await getLoyaltyUseCases()
  const res = await updateProfile(await current(), input)
  if (res.ok) refresh()
  return res
}

export async function changePasswordAction(input: unknown): Promise<Result> {
  if (!isObject(input)) return bad
  const { changePassword } = await getLoyaltyUseCases()
  return changePassword(await current(), input, await requestMeta())
}

export async function placeOrderAction(input: unknown): Promise<Result<{ reference: string }>> {
  if (!isObject(input)) return bad
  const { placeOrder } = await getLoyaltyUseCases()
  const res = await placeOrder(await current(), input, await requestMeta())
  if (res.ok) refresh()
  return res
}

export async function referCustomerAction(input: unknown): Promise<Result<{ reference: string }>> {
  if (!isObject(input)) return bad
  const { referCustomer } = await getLoyaltyUseCases()
  const res = await referCustomer(await current(), input)
  if (res.ok) refresh()
  return res
}
