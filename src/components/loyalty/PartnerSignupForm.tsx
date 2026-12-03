'use client'

import { useEffect, useId, useState, useTransition } from 'react'

import { registerPartnerAction } from '@/app/(frontend)/loyalty-actions'
import { useSite } from '@/components/providers/SiteProvider'
import { interpolate } from '@/domain/numbers'

import { Field, FormAlert, describe } from './Field'

type Option = { id: number; label: string }
export type TypeOption = { key: 'painter' | 'contractor' | 'engineering_office'; name: string; description?: string }

type Props = {
  types: TypeOption[]
  specialties: string[]
  cities: string[]
  branches: Option[]
  privacyNote?: string | null
  disclaimer?: string | null
  /** Pre-filled from an invite link (?ref=FF-XXXXXX). */
  referralCode?: string
  showLoginLink: boolean
}

export function PartnerSignupForm({ types, specialties, cities, branches, privacyNote, disclaimer, referralCode = '', showLoginLink }: Props) {
  const { ui, locale, href } = useSite()
  const id = useId()
  const [pending, start] = useTransition()
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [memberCode, setMemberCode] = useState<string | null>(null)
  const [form, setForm] = useState({
    partnerType: (types[0]?.key ?? 'painter') as TypeOption['key'],
    companyName: '',
    registryNumber: '',
    position: '',
    teamSize: '',
    serviceAreas: '',
    companyWebsite: '',
    about: '',
    name: '',
    phone: '',
    password: '',
    city: '',
    branchId: '',
    specialties: [] as string[],
    experienceYears: '',
    referralCode,
    consent: false,
    website: '',
  })
  const set = (patch: Partial<typeof form>) => setForm((f) => ({ ...f, ...patch }))
  // Invite links look like /technicians?ref=FF-XXXXXX#register
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get('ref')
    if (ref && /^[A-Za-z0-9-]{4,16}$/.test(ref)) setForm((f) => (f.referralCode ? f : { ...f, referralCode: ref.toUpperCase() }))
  }, [])
  const t = ui.technician
  const p = ui.partner
  const business = form.partnerType !== 'painter'

  if (memberCode !== null) {
    return (
      <div role="status" className="text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-teal text-2xl text-navy" aria-hidden="true">
          ✓
        </span>
        <h3 className="text-2xl">{t.success_title}</h3>
        {memberCode && (
          <p className="mx-auto mt-3 max-w-prose text-ink-2">
            {interpolate(t.success_body, { code: memberCode })}
          </p>
        )}
        {memberCode && (
          <p className="num mt-5 inline-block rounded-card border border-dashed border-teal px-5 py-2 text-2xl font-semibold tracking-widest" dir="ltr">
            {memberCode}
          </p>
        )}
        {showLoginLink && (
          <p className="mt-6">
            <a className="btn btn-primary" href={href('/account/login')}>
              {t.go_login}
            </a>
          </p>
        )}
      </div>
    )
  }

  return (
    <form
      noValidate
      className="grid gap-5 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        start(async () => {
          const res = await registerPartnerAction({
            ...form,
            teamSize: form.teamSize || undefined,
            serviceAreas: form.serviceAreas.split(/[,،]/).map((x) => x.trim()).filter(Boolean),
            branchId: form.branchId || undefined,
            experienceYears: form.experienceYears === '' ? undefined : form.experienceYears,
            referralCode: form.referralCode || undefined,
            locale,
          })
          if (res.ok) {
            setErrors({})
            setMemberCode(res.memberCode)
          } else if (res.error === 'validation') {
            setErrors(res.fieldErrors)
            const first = Object.keys(res.fieldErrors)[0]
            document.getElementById(`${id}-${first}`)?.focus()
          } else setErrors({ _form: res.error })
        })
      }}
    >
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set({ website: e.target.value })} />
      </div>

      {types.length > 1 && (
        <fieldset className="md:col-span-2">
          <legend className="field-label" id={`${id}-partnerType`} tabIndex={-1}>
            {p.type_title}
          </legend>
          <div className="grid gap-3 sm:grid-cols-3" role="radiogroup">
            {types.map((ty) => {
              const on = form.partnerType === ty.key
              return (
                <label
                  key={ty.key}
                  className={`flex cursor-pointer flex-col gap-1 rounded-card border-2 p-4 transition-colors ${on ? 'border-teal bg-teal-soft' : 'border-line hover:border-ink-2'}`}
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <input type="radio" name={`${id}-type`} className="h-4 w-4 accent-teal" checked={on} onChange={() => set({ partnerType: ty.key })} />
                    {ty.name}
                  </span>
                  {ty.description && <span className="text-sm text-ink-2">{ty.description}</span>}
                </label>
              )
            })}
          </div>
          {errors.partnerType && <p className="field-error">{ui.partner.err_type_closed}</p>}
        </fieldset>
      )}

      {business && (
        <>
          <h3 className="text-lg md:col-span-2">{p.business_section}</h3>
          <Field id={`${id}-companyName`} label={p.company_name} error={errors.companyName}>
            <input {...describe(`${id}-companyName`, errors.companyName)} className="field" autoComplete="organization" maxLength={160} value={form.companyName} onChange={(e) => set({ companyName: e.target.value })} />
          </Field>
          <Field id={`${id}-registryNumber`} label={p.registry} error={errors.registryNumber}>
            <input {...describe(`${id}-registryNumber`, errors.registryNumber)} className="field num" dir="ltr" maxLength={40} value={form.registryNumber} onChange={(e) => set({ registryNumber: e.target.value })} />
          </Field>
          <Field id={`${id}-position`} label={p.position} error={errors.position}>
            <input {...describe(`${id}-position`, errors.position)} className="field" autoComplete="organization-title" maxLength={80} value={form.position} onChange={(e) => set({ position: e.target.value })} />
          </Field>
          <Field id={`${id}-teamSize`} label={p.team_size} error={errors.teamSize}>
            <input {...describe(`${id}-teamSize`, errors.teamSize)} className="field num" inputMode="numeric" maxLength={6} value={form.teamSize} onChange={(e) => set({ teamSize: e.target.value.replace(/\D/g, '') })} />
          </Field>
          <Field id={`${id}-serviceAreas`} label={p.service_areas} hint={p.service_areas_hint} error={errors.serviceAreas}>
            <input {...describe(`${id}-serviceAreas`, errors.serviceAreas, p.service_areas_hint)} className="field" maxLength={400} value={form.serviceAreas} onChange={(e) => set({ serviceAreas: e.target.value })} />
          </Field>
          <Field id={`${id}-companyWebsite`} label={p.company_website} error={errors.companyWebsite}>
            <input {...describe(`${id}-companyWebsite`, errors.companyWebsite)} className="field" type="url" dir="ltr" inputMode="url" maxLength={200} placeholder="https://" value={form.companyWebsite} onChange={(e) => set({ companyWebsite: e.target.value })} />
          </Field>
          <Field id={`${id}-about`} label={p.about} error={errors.about} className="md:col-span-2">
            <textarea {...describe(`${id}-about`, errors.about)} className="field min-h-24" maxLength={1000} value={form.about} onChange={(e) => set({ about: e.target.value })} />
          </Field>
          <h3 className="text-lg md:col-span-2">{p.contact_section}</h3>
        </>
      )}

      <Field id={`${id}-name`} label={business ? p.contact_name : t.name} error={errors.name}>
        <input {...describe(`${id}-name`, errors.name)} className="field" autoComplete="name" maxLength={120} value={form.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <Field id={`${id}-phone`} label={t.phone} error={errors.phone}>
        <input {...describe(`${id}-phone`, errors.phone)} className="field num" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" maxLength={32} value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
      </Field>
      <Field id={`${id}-password`} label={t.password} hint={t.password_hint} error={errors.password}>
        <input {...describe(`${id}-password`, errors.password, t.password_hint)} className="field" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={form.password} onChange={(e) => set({ password: e.target.value })} />
      </Field>
      <Field id={`${id}-city`} label={t.city} error={errors.city}>
        <input {...describe(`${id}-city`, errors.city)} className="field" list={`${id}-cities`} maxLength={120} value={form.city} onChange={(e) => set({ city: e.target.value })} />
        <datalist id={`${id}-cities`}>
          {cities.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>
      <Field id={`${id}-branchId`} label={t.branch} error={errors.branchId}>
        <select {...describe(`${id}-branchId`, errors.branchId)} className="field" value={form.branchId} onChange={(e) => set({ branchId: e.target.value })}>
          <option value="">{t.branch_none}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id={`${id}-experienceYears`} label={t.experience} error={errors.experienceYears} className={business ? 'hidden' : ''}>
        <input {...describe(`${id}-experienceYears`, errors.experienceYears)} className="field num" inputMode="numeric" maxLength={2} value={form.experienceYears} onChange={(e) => set({ experienceYears: e.target.value.replace(/\D/g, '') })} />
      </Field>

      <fieldset className="md:col-span-2" aria-describedby={errors.specialties ? `${id}-specialties-err` : undefined}>
        <legend className="field-label" id={`${id}-specialties`} tabIndex={-1}>
          {business ? p.work_types : t.specialties}
        </legend>
        <div className="flex flex-wrap gap-2">
          {specialties.map((s) => {
            const on = form.specialties.includes(s)
            return (
              <button key={s} type="button" className="chip" aria-pressed={on} onClick={() => set({ specialties: on ? form.specialties.filter((x) => x !== s) : [...form.specialties, s] })}>
                {s}
              </button>
            )
          })}
        </div>
        {errors.specialties && (
          <p id={`${id}-specialties-err`} className="field-error">
            {ui.quote.err_required}
          </p>
        )}
      </fieldset>

      <Field id={`${id}-referralCode`} label={t.referral} error={errors.referralCode} className="md:col-span-2 md:max-w-sm">
        <input {...describe(`${id}-referralCode`, errors.referralCode)} className="field num uppercase" dir="ltr" maxLength={16} placeholder="FF-XXXXXX" value={form.referralCode} onChange={(e) => set({ referralCode: e.target.value })} />
      </Field>

      <div className="md:col-span-2">
        <label className="flex items-start gap-3">
          <input id={`${id}-consent`} type="checkbox" className="mt-1.5 h-4 w-4 accent-teal" checked={form.consent} onChange={(e) => set({ consent: e.target.checked })} aria-invalid={Boolean(errors.consent) || undefined} />
          <span>{t.consent}</span>
        </label>
        {errors.consent && <p className="field-error">{t.err_consent_required}</p>}
        {privacyNote && <p className="mt-3 text-sm text-ink-2">{privacyNote}</p>}
      </div>

      <div className="md:col-span-2">
        <FormAlert code={errors._form} />
      </div>

      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? ui.quote.submitting : t.submit}
        </button>
        {showLoginLink && (
          <p className="text-ink-2">
            {t.have_account}{' '}
            <a className="link-underline font-semibold text-ink" href={href('/account/login')}>
              {t.go_login}
            </a>
          </p>
        )}
      </div>
      {disclaimer && <p className="text-sm text-ink-2 md:col-span-2">{disclaimer}</p>}
    </form>
  )
}
