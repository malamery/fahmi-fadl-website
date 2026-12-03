'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useId, useRef, useState, useTransition } from 'react'

import {
  cancelRedemptionAction,
  changePasswordAction,
  loginPartnerAction,
  placeOrderAction,
  referCustomerAction,
  redeemAction,
  submitClaimAction,
  updateProfileAction,
} from '@/app/(frontend)/loyalty-actions'
import { useSite } from '@/components/providers/SiteProvider'
import { interpolate } from '@/domain/numbers'

import { Field, FormAlert, describe } from './Field'

type Option = { id: number; label: string }
type Errors = Record<string, string>

const formError = (res: { ok: false; error: string; fieldErrors?: Errors }): Errors =>
  res.error === 'validation' && res.fieldErrors ? res.fieldErrors : { _form: res.error }

/* ------------------------------------------------------------------ */

export function AccountNav() {
  const { ui, href } = useSite()
  const pathname = usePathname()
  const items = [
    { path: '/account', label: ui.account.tab_overview },
    { path: '/account/orders', label: ui.partner.tab_orders },
    { path: '/account/rewards', label: ui.account.tab_rewards },
    { path: '/account/activity', label: ui.account.tab_activity },
    { path: '/account/profile', label: ui.account.tab_profile },
  ]
  return (
    <nav aria-label={ui.loyalty.nav_account} className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-1 border-b border-line">
        {items.map((i) => {
          const target = href(i.path)
          const active = pathname === target
          return (
            <li key={i.path}>
              <a
                href={target}
                aria-current={active ? 'page' : undefined}
                className={`-mb-px inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-4 font-semibold transition-colors ${active ? 'border-teal text-ink' : 'border-transparent text-ink-2 hover:text-ink'}`}
              >
                {i.label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* ------------------------------------------------------------------ */

export function LoginForm({ next }: { next: string }) {
  const { ui } = useSite()
  const id = useId()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [form, setForm] = useState({ phone: '', password: '' })
  return (
    <form
      noValidate
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await loginPartnerAction(form)
          if (res.ok) {
            router.replace(next)
            router.refresh()
          } else setErrors(formError(res))
        })
      }}
    >
      <Field id={`${id}-phone`} label={ui.loyalty.phone} error={errors.phone}>
        <input {...describe(`${id}-phone`, errors.phone)} name="phone" className="field num" type="tel" dir="ltr" inputMode="tel" autoComplete="username" maxLength={32} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </Field>
      <Field id={`${id}-password`} label={ui.loyalty.password} error={errors.password}>
        <input {...describe(`${id}-password`, errors.password)} name="password" className="field" type="password" autoComplete="current-password" maxLength={128} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </Field>
      <FormAlert code={errors._form} />
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? ui.quote.submitting : ui.loyalty.login_submit}
      </button>
    </form>
  )
}

/* ------------------------------------------------------------------ */

/** Shrinks phone photos before upload: faster on slow mobile data, and well under the size limit. */
async function downscale(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 600_000) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82))
    return blob ? new File([blob], 'receipt.jpg', { type: 'image/jpeg' }) : file
  } catch {
    return file
  }
}

export function ClaimForm({ branches, basis, currency, requireReceipt, defaultBranch }: { branches: Option[]; basis: 'amount' | 'litres'; currency?: string | null; requireReceipt: boolean; defaultBranch?: number | null }) {
  const { ui, locale } = useSite()
  const a = ui.account
  const id = useId()
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState<string | null>(null)
  const today = new Date().toISOString().slice(0, 10)

  return (
    <form
      ref={formRef}
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        start(async () => {
          const file = data.get('receipt')
          if (file instanceof File && file.size > 0) data.set('receipt', await downscale(file))
          const res = await submitClaimAction(data)
          if (res.ok) {
            setErrors({})
            setDone(interpolate(a.claim_success, { ref: res.reference }))
            formRef.current?.reset()
            router.refresh()
          } else {
            setDone(null)
            setErrors(formError(res))
          }
        })
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <Field id={`${id}-inv`} label={a.invoice_number} error={errors.invoiceNumber}>
        <input {...describe(`${id}-inv`, errors.invoiceNumber)} name="invoiceNumber" className="field num" dir="ltr" maxLength={40} required />
      </Field>
      <Field id={`${id}-date`} label={a.invoice_date} error={errors.invoiceDate}>
        <input {...describe(`${id}-date`, errors.invoiceDate)} name="invoiceDate" type="date" max={today} defaultValue={today} className="field num" required />
      </Field>
      <Field id={`${id}-loc`} label={a.branch} error={errors.locationId} className="sm:col-span-2">
        <select {...describe(`${id}-loc`, errors.locationId)} name="locationId" className="field" defaultValue={defaultBranch ?? ''} required>
          <option value="">{a.choose_branch}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </Field>
      {basis === 'amount' ? (
        <Field id={`${id}-amount`} label={currency ? `${a.amount} (${currency})` : a.amount} error={errors.amount}>
          <input {...describe(`${id}-amount`, errors.amount)} name="amount" inputMode="decimal" className="field num" dir="ltr" maxLength={16} />
        </Field>
      ) : (
        <Field id={`${id}-litres`} label={a.litres} error={errors.litres ?? errors.amount}>
          <input {...describe(`${id}-litres`, errors.litres ?? errors.amount)} name="litres" inputMode="decimal" className="field num" dir="ltr" maxLength={10} />
        </Field>
      )}
      <Field id={`${id}-receipt`} label={a.receipt} hint={a.receipt_hint} error={errors.receipt}>
        <input {...describe(`${id}-receipt`, errors.receipt, a.receipt_hint)} name="receipt" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" capture="environment" required={requireReceipt} className="field file:me-3 file:rounded-full file:border-0 file:bg-surface file:px-3 file:py-1 file:font-semibold" />
      </Field>
      <Field id={`${id}-note`} label={a.note} error={errors.note} className="sm:col-span-2">
        <input {...describe(`${id}-note`, errors.note)} name="note" className="field" maxLength={500} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormAlert code={errors._form} />
        {done && <FormAlert tone="success" code={done} />}
        <div>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? ui.quote.submitting : a.claim_submit}
          </button>
        </div>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */

export function RedeemButton({ rewardId, rewardName, branches, defaultBranch, disabledLabel }: { rewardId: number; rewardName: string; branches: Option[]; defaultBranch?: number | null; disabledLabel?: string | null }) {
  const { ui } = useSite()
  const a = ui.account
  const id = useId()
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState<string | null>(null)
  const [locationId, setLocationId] = useState(defaultBranch ? String(defaultBranch) : '')

  if (disabledLabel) {
    return (
      <p className="rounded-full bg-surface px-4 py-2 text-center text-sm font-semibold text-ink-2">{disabledLabel}</p>
    )
  }
  return (
    <>
      <button type="button" className="btn btn-primary w-full" onClick={() => dialog.current?.showModal()}>
        {a.redeem}
      </button>
      <dialog ref={dialog} aria-labelledby={`${id}-title`} className="m-auto w-[min(28rem,92vw)] rounded-panel bg-bg p-0 text-ink backdrop:bg-navy/60" onClose={() => { if (done) router.refresh() }}>
        <div className="p-6">
          <h2 id={`${id}-title`} className="text-xl">{rewardName}</h2>
          {done ? (
            <>
              <FormAlert tone="success" code={done} />
              <button type="button" className="btn btn-outline mt-4 w-full" onClick={() => dialog.current?.close()}>
                {ui.common.close}
              </button>
            </>
          ) : (
            <form
              className="mt-4 grid gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                start(async () => {
                  const res = await redeemAction({ rewardId, locationId })
                  if (res.ok) setDone(interpolate(a.redeem_success, { ref: res.reference }))
                  else setErrors(formError(res))
                })
              }}
            >
              <Field id={`${id}-loc`} label={a.pickup_at} error={errors.locationId}>
                <select {...describe(`${id}-loc`, errors.locationId)} className="field" value={locationId} onChange={(e) => setLocationId(e.target.value)} required>
                  <option value="">{a.choose_branch}</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </Field>
              <FormAlert code={errors._form ?? errors.rewardId} />
              <div className="flex gap-3">
                <button type="submit" className="btn btn-primary flex-1" disabled={pending}>
                  {pending ? ui.quote.submitting : a.redeem_confirm}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => dialog.current?.close()}>
                  {ui.common.close}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </>
  )
}

export function CancelRequestButton({ id }: { id: number }) {
  const { ui } = useSite()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [error, setError] = useState<string>()
  return (
    <>
      <button
        type="button"
        className="text-sm font-semibold text-ink-2 underline underline-offset-4 hover:text-ink"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await cancelRedemptionAction(id)
            if (res.ok) router.refresh()
            else setError(res.error)
          })
        }
      >
        {ui.account.cancel_request}
      </button>
      <FormAlert code={error} />
    </>
  )
}

/* ------------------------------------------------------------------ */

export function ProfileForm({
  initial,
  specialties,
  branches,
}: {
  initial: {
    name: string
    city: string
    branchId: string
    specialties: string[]
    experienceYears: string
    email: string
    business: boolean
    companyName: string
    registryNumber: string
    position: string
    teamSize: string
    serviceAreas: string
    companyWebsite: string
    about: string
  }
  specialties: string[]
  branches: Option[]
}) {
  const { ui } = useSite()
  const id = useId()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState(initial)
  const set = (p: Partial<typeof form>) => {
    setSaved(false)
    setForm((f) => ({ ...f, ...p }))
  }
  const options = Array.from(new Set([...specialties, ...initial.specialties]))
  return (
    <form
      noValidate
      className="grid gap-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await updateProfileAction({
            ...form,
            experienceYears: form.experienceYears || undefined,
            branchId: form.branchId || undefined,
            email: form.email || undefined,
            teamSize: form.teamSize || undefined,
            serviceAreas: form.serviceAreas.split(/[,،]/).map((x) => x.trim()).filter(Boolean),
          })
          if (res.ok) {
            setErrors({})
            setSaved(true)
            router.refresh()
          } else setErrors(formError(res))
        })
      }}
    >
      {form.business && (
        <>
          <Field id={`${id}-company`} label={ui.partner.company_name} error={errors.companyName}>
            <input {...describe(`${id}-company`, errors.companyName)} className="field" maxLength={160} value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} />
          </Field>
          <Field id={`${id}-registry`} label={ui.partner.registry} error={errors.registryNumber}>
            <input {...describe(`${id}-registry`, errors.registryNumber)} className="field num" dir="ltr" maxLength={40} value={form.registryNumber} onChange={(e) => set({ registryNumber: e.target.value })} />
          </Field>
          <Field id={`${id}-position`} label={ui.partner.position} error={errors.position}>
            <input {...describe(`${id}-position`, errors.position)} className="field" maxLength={80} value={form.position} onChange={(e) => set({ position: e.target.value })} />
          </Field>
          <Field id={`${id}-team`} label={ui.partner.team_size} error={errors.teamSize}>
            <input {...describe(`${id}-team`, errors.teamSize)} className="field num" inputMode="numeric" maxLength={6} value={form.teamSize} onChange={(e) => set({ teamSize: e.target.value.replace(/\D/g, '') })} />
          </Field>
          <Field id={`${id}-areas`} label={ui.partner.service_areas} hint={ui.partner.service_areas_hint} error={errors.serviceAreas}>
            <input {...describe(`${id}-areas`, errors.serviceAreas, ui.partner.service_areas_hint)} className="field" maxLength={400} value={form.serviceAreas} onChange={(e) => set({ serviceAreas: e.target.value })} />
          </Field>
          <Field id={`${id}-web`} label={ui.partner.company_website} error={errors.companyWebsite}>
            <input {...describe(`${id}-web`, errors.companyWebsite)} className="field" type="url" dir="ltr" maxLength={200} value={form.companyWebsite} onChange={(e) => set({ companyWebsite: e.target.value })} />
          </Field>
          <Field id={`${id}-about`} label={ui.partner.about} error={errors.about} className="sm:col-span-2">
            <textarea {...describe(`${id}-about`, errors.about)} className="field min-h-24" maxLength={1000} value={form.about} onChange={(e) => set({ about: e.target.value })} />
          </Field>
        </>
      )}
      <Field id={`${id}-name`} label={form.business ? ui.partner.contact_name : ui.technician.name} error={errors.name}>
        <input {...describe(`${id}-name`, errors.name)} className="field" autoComplete="name" maxLength={120} value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <Field id={`${id}-email`} label={ui.account.email_optional} error={errors.email}>
        <input {...describe(`${id}-email`, errors.email)} className="field" type="email" dir="ltr" autoComplete="email" maxLength={160} value={form.email} onChange={(e) => set({ email: e.target.value })} />
      </Field>
      <Field id={`${id}-city`} label={ui.technician.city} error={errors.city}>
        <input {...describe(`${id}-city`, errors.city)} className="field" maxLength={120} value={form.city} onChange={(e) => set({ city: e.target.value })} />
      </Field>
      <Field id={`${id}-branch`} label={ui.technician.branch} error={errors.branchId}>
        <select {...describe(`${id}-branch`, errors.branchId)} className="field" value={form.branchId} onChange={(e) => set({ branchId: e.target.value })}>
          <option value="">{ui.technician.branch_none}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-exp`} label={ui.technician.experience} error={errors.experienceYears}>
        <input {...describe(`${id}-exp`, errors.experienceYears)} className="field num" inputMode="numeric" maxLength={2} value={form.experienceYears} onChange={(e) => set({ experienceYears: e.target.value.replace(/\D/g, '') })} />
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="field-label">{ui.technician.specialties}</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((s) => {
            const on = form.specialties.includes(s)
            return (
              <button key={s} type="button" className="chip" aria-pressed={on} onClick={() => set({ specialties: on ? form.specialties.filter((x) => x !== s) : [...form.specialties, s] })}>
                {s}
              </button>
            )
          })}
        </div>
      </fieldset>
      <div className="grid gap-3 sm:col-span-2">
        <FormAlert code={errors._form} />
        {saved && <FormAlert tone="success" code={ui.account.saved} />}
        <div>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? ui.quote.submitting : ui.account.save}
          </button>
        </div>
      </div>
    </form>
  )
}

export function PasswordForm() {
  const { ui } = useSite()
  const a = ui.account
  const id = useId()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState(false)
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  return (
    <form
      noValidate
      className="grid gap-5 sm:grid-cols-3"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await changePasswordAction(form)
          if (res.ok) {
            setErrors({})
            setDone(true)
            setForm({ current: '', next: '', confirm: '' })
          } else {
            setDone(false)
            setErrors(formError(res))
          }
        })
      }}
    >
      <Field id={`${id}-cur`} label={a.current_password} error={errors.current}>
        <input {...describe(`${id}-cur`, errors.current)} className="field" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} />
      </Field>
      <Field id={`${id}-new`} label={a.new_password} hint={ui.technician.password_hint} error={errors.next}>
        <input {...describe(`${id}-new`, errors.next, ui.technician.password_hint)} className="field" type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} />
      </Field>
      <Field id={`${id}-conf`} label={a.confirm_password} error={errors.confirm}>
        <input {...describe(`${id}-conf`, errors.confirm)} className="field" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
      </Field>
      <div className="grid gap-3 sm:col-span-3">
        <FormAlert code={errors._form} />
        {done && <FormAlert tone="success" code={a.password_changed} />}
        <div>
          <button type="submit" className="btn btn-outline" disabled={pending}>
            {pending ? ui.quote.submitting : a.password_title}
          </button>
        </div>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */

type Family = { id: number; name: string }

export function OrderForm({ families, projectTypes, cities, defaultCity }: { families: Family[]; projectTypes: string[]; cities: string[]; defaultCity: string }) {
  const { ui } = useSite()
  const p = ui.partner
  const q = ui.quote
  const id = useId()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState<string | null>(null)
  const empty = { projectName: '', projectType: projectTypes[0] ?? '', city: defaultCity, items: [] as number[], details: '', notes: '', preferredChannel: 'whatsapp' as 'whatsapp' | 'call' | 'email' }
  const [form, setForm] = useState(empty)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await placeOrderAction({
            ...form,
            items: form.items.map((fid) => ({ familyId: fid, label: families.find((f) => f.id === fid)?.name ?? '' })),
          })
          if (res.ok) {
            setErrors({})
            setDone(interpolate(p.order_success, { ref: res.reference }))
            setForm(empty)
            router.refresh()
          } else {
            setDone(null)
            setErrors(formError(res))
          }
        })
      }}
    >
      <Field id={`${id}-pn`} label={p.project_name} error={errors.projectName}>
        <input {...describe(`${id}-pn`, errors.projectName)} className="field" maxLength={160} value={form.projectName} onChange={(e) => set({ projectName: e.target.value })} />
      </Field>
      <Field id={`${id}-pt`} label={q.projectType} error={errors.projectType}>
        <select {...describe(`${id}-pt`, errors.projectType)} className="field" value={form.projectType} onChange={(e) => set({ projectType: e.target.value })}>
          {projectTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-city`} label={q.city} error={errors.city}>
        <input {...describe(`${id}-city`, errors.city)} className="field" list={`${id}-cities`} maxLength={120} value={form.city} onChange={(e) => set({ city: e.target.value })} />
        <datalist id={`${id}-cities`}>
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
      <Field id={`${id}-ch`} label={q.channel} error={errors.preferredChannel}>
        <select {...describe(`${id}-ch`)} className="field" value={form.preferredChannel} onChange={(e) => set({ preferredChannel: e.target.value as typeof form.preferredChannel })}>
          <option value="whatsapp">{q.channel_whatsapp}</option>
          <option value="call">{q.channel_call}</option>
          <option value="email">{q.channel_email}</option>
        </select>
      </Field>
      <fieldset className="sm:col-span-2">
        <legend className="field-label" id={`${id}-items`} tabIndex={-1}>
          {q.chooseFamilies}
        </legend>
        <div className="flex flex-wrap gap-2">
          {families.map((f) => {
            const on = form.items.includes(f.id)
            return (
              <button key={f.id} type="button" className="chip" aria-pressed={on} onClick={() => set({ items: on ? form.items.filter((x) => x !== f.id) : [...form.items, f.id] })}>
                {f.name}
              </button>
            )
          })}
        </div>
      </fieldset>
      <Field id={`${id}-det`} label={q.details} hint={q.detailsHint} error={errors.details ?? errors.items} className="sm:col-span-2">
        <textarea {...describe(`${id}-det`, errors.details ?? errors.items, q.detailsHint)} className="field min-h-28" maxLength={2000} value={form.details} onChange={(e) => set({ details: e.target.value })} />
      </Field>
      <Field id={`${id}-notes`} label={q.notes} error={errors.notes} className="sm:col-span-2">
        <input {...describe(`${id}-notes`, errors.notes)} className="field" maxLength={1000} value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
      </Field>
      <div className="grid gap-3 sm:col-span-2">
        <FormAlert code={errors._form} />
        {done && <FormAlert tone="success" code={done} />}
        <div>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? q.submitting : q.submit}
          </button>
        </div>
      </div>
    </form>
  )
}

export function ReferForm({ cities, projectTypes }: { cities: string[]; projectTypes: string[] }) {
  const { ui } = useSite()
  const p = ui.partner
  const id = useId()
  const router = useRouter()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Errors>({})
  const [done, setDone] = useState<string | null>(null)
  const empty = { customerName: '', customerPhone: '', city: '', projectType: '', details: '', customerConsent: false }
  const [form, setForm] = useState(empty)
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await referCustomerAction({ ...form, projectType: form.projectType || undefined })
          if (res.ok) {
            setErrors({})
            setDone(interpolate(p.refer_success, { ref: res.reference }))
            setForm(empty)
            router.refresh()
          } else {
            setDone(null)
            setErrors(formError(res))
          }
        })
      }}
    >
      <Field id={`${id}-cn`} label={p.customer_name} error={errors.customerName}>
        <input {...describe(`${id}-cn`, errors.customerName)} className="field" maxLength={120} value={form.customerName} onChange={(e) => set({ customerName: e.target.value })} />
      </Field>
      <Field id={`${id}-cp`} label={p.customer_phone} error={errors.customerPhone}>
        <input {...describe(`${id}-cp`, errors.customerPhone)} className="field num" type="tel" dir="ltr" inputMode="tel" maxLength={32} value={form.customerPhone} onChange={(e) => set({ customerPhone: e.target.value })} />
      </Field>
      <Field id={`${id}-city`} label={ui.quote.city} error={errors.city}>
        <input {...describe(`${id}-city`, errors.city)} className="field" list={`${id}-cities`} maxLength={120} value={form.city} onChange={(e) => set({ city: e.target.value })} />
        <datalist id={`${id}-cities`}>
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
      <Field id={`${id}-pt`} label={ui.quote.projectType} error={errors.projectType}>
        <select {...describe(`${id}-pt`)} className="field" value={form.projectType} onChange={(e) => set({ projectType: e.target.value })}>
          <option value="">—</option>
          {projectTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-det`} label={ui.quote.details} error={errors.details} className="sm:col-span-2">
        <textarea {...describe(`${id}-det`, errors.details)} className="field min-h-24" maxLength={2000} value={form.details} onChange={(e) => set({ details: e.target.value })} />
      </Field>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1.5 h-4 w-4 accent-teal" checked={form.customerConsent} onChange={(e) => set({ customerConsent: e.target.checked })} aria-invalid={Boolean(errors.customerConsent) || undefined} />
          <span>{p.customer_consent}</span>
        </label>
        {errors.customerConsent && <p className="field-error">{ui.technician.err_consent_required}</p>}
      </div>
      <div className="grid gap-3 sm:col-span-2">
        <FormAlert code={errors._form} />
        {done && <FormAlert tone="success" code={done} />}
        <div>
          <button type="submit" className="btn btn-primary" disabled={pending}>
            {pending ? ui.quote.submitting : p.refer_submit}
          </button>
        </div>
      </div>
    </form>
  )
}
