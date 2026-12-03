'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useId, useMemo, useRef, useState, useTransition } from 'react'

import { submitQuoteAction } from '@/app/(frontend)/actions'
import type { FamilyView } from '@/components/blocks/views'
import { readReferral, useOrderList, useSite } from '@/components/providers/SiteProvider'
import { quoteRequestSchema, summarizeQuote, type PreferredChannel } from '@/domain/leads'
import { interpolate } from '@/domain/numbers'
import { whatsappHref } from '@/domain/phone'

type Props = { families: FamilyView[]; projectTypes: string[]; cities: string[] }

type Form = {
  familyIds: number[]
  details: string
  projectType: string
  city: string
  cityOther: string
  name: string
  phone: string
  email: string
  preferredChannel: PreferredChannel
  notes: string
  website: string
}

const STEPS = ['items', 'project', 'city', 'contact', 'review'] as const

/** First-touch campaign tags (utm_*) from the landing URL, kept for the browser session. */
function readCampaign(): { utmSource?: string; utmMedium?: string; utmCampaign?: string } {
  if (typeof window === 'undefined') return {}
  try {
    const q = new URLSearchParams(window.location.search)
    const fresh = { utmSource: q.get('utm_source'), utmMedium: q.get('utm_medium'), utmCampaign: q.get('utm_campaign') }
    if (fresh.utmSource || fresh.utmMedium || fresh.utmCampaign) window.sessionStorage.setItem('ff_utm', JSON.stringify(fresh))
    const saved = JSON.parse(window.sessionStorage.getItem('ff_utm') ?? 'null') ?? fresh
    return {
      utmSource: saved.utmSource || undefined,
      utmMedium: saved.utmMedium || undefined,
      utmCampaign: saved.utmCampaign || undefined,
    }
  } catch {
    return {}
  }
}

export function QuoteWizard({ families, projectTypes, cities }: Props) {
  const { ui, locale, href, privacyPath, whatsapp } = useSite()
  const order = useOrderList()
  const pathname = usePathname()
  const id = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, startTransition] = useTransition()
  const [done, setDone] = useState<{ reference: string; summary: string } | null>(null)
  const [form, setForm] = useState<Form>({
    familyIds: [],
    details: '',
    projectType: '',
    city: '',
    cityOther: '',
    name: '',
    phone: '',
    email: '',
    preferredChannel: 'whatsapp',
    notes: '',
    website: '',
  })

  // Pre-fill from the visitor's order list.
  useEffect(() => {
    const ids = order.items.map((i) => i.familyId).filter((x): x is number => typeof x === 'number')
    if (ids.length) setForm((f) => ({ ...f, familyIds: Array.from(new Set([...f.familyIds, ...ids])) }))
    // Only on first load of the list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.items.length])

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => {
      const { [key as string]: _drop, ...rest } = e
      return rest
    })
  }

  const payload = useMemo(
    () => ({
      items: form.familyIds
        .map((fid) => families.find((f) => f.id === fid))
        .filter(Boolean)
        .map((f) => ({ familyId: f!.id, label: f!.name })),
      details: form.details,
      projectType: form.projectType,
      city: form.city === '__other' ? form.cityOther : form.city,
      name: form.name,
      phone: form.phone,
      email: form.email,
      preferredChannel: form.preferredChannel,
      notes: form.notes,
      locale,
      sourcePath: pathname ?? '/',
      ...readCampaign(),
      website: form.website,
    }),
    [form, families, locale, pathname],
  )

  const stepFields: Record<(typeof STEPS)[number], string[]> = {
    items: ['items', 'details'],
    project: ['projectType'],
    city: ['city'],
    contact: ['name', 'phone', 'email'],
    review: [],
  }

  /** Validates only the fields that belong to step `index` (same schema as the server). Returns the errors found. */
  const validateStep = (index: number): Record<string, string> => {
    const fields = index === STEPS.length - 1 ? null : stepFields[STEPS[index]]
    const found: Record<string, string> = {}
    const result = quoteRequestSchema.safeParse(payload)
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0])
        if ((!fields || fields.includes(key)) && !found[key]) found[key] = issue.message
      }
    }
    // The "items or details" rule is an object-level refinement; check it explicitly per step.
    if ((index === 0 || !fields) && payload.items.length === 0 && !payload.details.trim()) found.items = 'items_required'
    setErrors(found)
    return found
  }

  const goTo = (next: number) => {
    setStep(next)
    requestAnimationFrame(() => headingRef.current?.focus())
  }

  const errorText = (code?: string) => (code ? (ui.quote as Record<string, string>)[`err_${code}`] ?? ui.quote.err_required : null)

  const submit = () => {
    const found = validateStep(STEPS.length - 1)
    if (Object.keys(found).length > 0) {
      // Jump back to the first step with an error.
      const firstBad = STEPS.findIndex((st) => stepFields[st].some((f) => found[f]))
      if (firstBad >= 0) goTo(firstBad)
      return
    }
    startTransition(async () => {
      const res = await submitQuoteAction({ ...payload, ref: readReferral() })
      if (res.ok) {
        const parsed = quoteRequestSchema.parse(payload)
        const summary = summarizeQuote(parsed, res.reference, {
          reference: ui.quote.summaryReference,
          name: ui.quote.summaryName,
          city: ui.quote.summaryCity,
          projectType: ui.quote.summaryProject,
          items: ui.quote.summaryItems,
          details: ui.quote.summaryDetails,
        })
        setDone({ reference: res.reference, summary })
        order.clear()
        requestAnimationFrame(() => headingRef.current?.focus())
      } else if (res.error === 'validation') {
        setErrors(res.fieldErrors)
      } else {
        setErrors({ _form: res.error })
      }
    })
  }

  if (done) {
    return (
      <div className="card p-8 text-center md:p-12" role="status">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-teal text-2xl text-navy" aria-hidden="true">
          ✓
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none">
          {ui.quote.successTitle}
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-ink-2">{ui.quote.successBody}</p>
        <p className="mt-6">
          {ui.quote.reference}: <strong className="num text-xl">{done.reference}</strong>
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a href={whatsappHref(whatsapp, done.summary)} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
            {ui.quote.sendWhatsapp}
          </a>
          <button type="button" className="btn btn-outline" onClick={() => { setDone(null); setStep(0); setForm((f) => ({ ...f, familyIds: [], details: '', notes: '' })) }}>
            {ui.quote.newRequest}
          </button>
        </div>
      </div>
    )
  }

  const stepLabels = [ui.quote.stepItems, ui.quote.stepProject, ui.quote.stepCity, ui.quote.stepContact, ui.quote.stepReview]
  const fieldId = (name: string) => `${id}-${name}`
  const describedBy = (name: string) => (errors[name] ? `${fieldId(name)}-err` : undefined)
  const errorMsg = (name: string) =>
    errors[name] ? (
      <p id={`${fieldId(name)}-err`} className="field-error">
        {errorText(errors[name])}
      </p>
    ) : null

  return (
    <form
      className="card p-5 md:p-8"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (step < STEPS.length - 1) {
          if (Object.keys(validateStep(step)).length === 0) goTo(step + 1)
        } else submit()
      }}
    >
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-5 gap-2" aria-label={interpolate(ui.quote.stepOf, { n: step + 1, total: STEPS.length })}>
        {stepLabels.map((label, i) => (
          <li key={label} aria-current={i === step ? 'step' : undefined}>
            <span className={`block h-1.5 rounded-full ${i <= step ? 'bg-primary' : 'bg-line'}`} />
            <span className={`mt-2 hidden text-xs sm:block ${i === step ? 'font-semibold' : 'text-ink-2'}`}>{label}</span>
          </li>
        ))}
      </ol>

      <p className="num text-sm text-ink-2">{interpolate(ui.quote.stepOf, { n: step + 1, total: STEPS.length })}</p>
      <h2 ref={headingRef} tabIndex={-1} className="mb-6 text-2xl outline-none">
        {stepLabels[step]}
      </h2>

      {/* Honeypot: hidden from people and assistive tech, bots fill it. */}
      <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={fieldId('website')}>{ui.quote.honeypot}</label>
        <input id={fieldId('website')} tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
      </div>

      {step === 0 && (
        <div className="space-y-6">
          <fieldset>
            <legend className="field-label">{ui.quote.chooseFamilies}</legend>
            <div className="flex flex-wrap gap-2">
              {families.map((f) => {
                const on = form.familyIds.includes(f.id)
                return (
                  <button
                    key={f.id}
                    type="button"
                    className="chip"
                    aria-pressed={on}
                    onClick={() => set('familyIds', on ? form.familyIds.filter((x) => x !== f.id) : [...form.familyIds, f.id])}
                  >
                    <span aria-hidden="true">{on ? '✓' : '+'}</span>
                    {f.name}
                  </button>
                )
              })}
            </div>
            {errorMsg('items')}
          </fieldset>
          <div>
            <label htmlFor={fieldId('details')} className="field-label">
              {ui.quote.details}
            </label>
            <textarea
              id={fieldId('details')}
              rows={4}
              maxLength={2000}
              className="field"
              value={form.details}
              onChange={(e) => set('details', e.target.value)}
              aria-describedby={`${fieldId('details')}-hint`}
            />
            <p id={`${fieldId('details')}-hint`} className="mt-1 text-sm text-ink-2">
              {ui.quote.detailsHint}
            </p>
          </div>
        </div>
      )}

      {step === 1 && (
        <fieldset>
          <legend className="field-label">{ui.quote.projectType}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {projectTypes.map((p) => (
              <label key={p} className="chip cursor-pointer rounded-card">
                <input type="radio" name="projectType" className="accent-teal" checked={form.projectType === p} onChange={() => set('projectType', p)} />
                {p}
              </label>
            ))}
          </div>
          {errorMsg('projectType')}
        </fieldset>
      )}

      {step === 2 && (
        <fieldset>
          <legend className="field-label">{ui.quote.city}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {[...cities, '__other'].map((c) => (
              <label key={c} className="chip cursor-pointer rounded-card">
                <input type="radio" name="city" className="accent-teal" checked={form.city === c} onChange={() => set('city', c)} />
                {c === '__other' ? ui.quote.cityOther : c}
              </label>
            ))}
          </div>
          {form.city === '__other' && (
            <input
              className="field mt-3"
              aria-label={ui.quote.cityOther}
              placeholder={ui.quote.cityOtherPlaceholder}
              maxLength={120}
              value={form.cityOther}
              onChange={(e) => set('cityOther', e.target.value)}
            />
          )}
          {errorMsg('city')}
        </fieldset>
      )}

      {step === 3 && (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor={fieldId('name')} className="field-label">
              {ui.quote.name}
            </label>
            <input id={fieldId('name')} className="field" autoComplete="name" maxLength={120} value={form.name} onChange={(e) => set('name', e.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={describedBy('name')} />
            {errorMsg('name')}
          </div>
          <div>
            <label htmlFor={fieldId('phone')} className="field-label">
              {ui.quote.phone}
            </label>
            <input id={fieldId('phone')} className="field num" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" maxLength={32} value={form.phone} onChange={(e) => set('phone', e.target.value)} aria-invalid={Boolean(errors.phone)} aria-describedby={describedBy('phone')} />
            {errorMsg('phone')}
          </div>
          <div>
            <label htmlFor={fieldId('email')} className="field-label">
              {ui.quote.email}
            </label>
            <input id={fieldId('email')} className="field" type="email" dir="ltr" autoComplete="email" maxLength={160} value={form.email} onChange={(e) => set('email', e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={describedBy('email')} />
            {errorMsg('email')}
          </div>
          <fieldset>
            <legend className="field-label">{ui.quote.channel}</legend>
            <div className="flex flex-wrap gap-2">
              {(['whatsapp', 'call', 'email'] as const).map((c) => (
                <label key={c} className="chip cursor-pointer">
                  <input type="radio" name="channel" className="accent-teal" checked={form.preferredChannel === c} onChange={() => set('preferredChannel', c)} />
                  {(ui.quote as Record<string, string>)[`channel_${c}`]}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="md:col-span-2">
            <label htmlFor={fieldId('notes')} className="field-label">
              {ui.quote.notes}
            </label>
            <textarea id={fieldId('notes')} rows={3} maxLength={2000} className="field" value={form.notes} onChange={(e) => set('notes', e.target.value)} />
          </div>
        </div>
      )}

      {step === 4 && (
        <dl className="divide-y divide-line rounded-panel border border-line">
          {[
            [ui.quote.stepItems, [...payload.items.map((i) => i.label), payload.details].filter(Boolean).join(' — '), 0],
            [ui.quote.stepProject, payload.projectType, 1],
            [ui.quote.stepCity, payload.city, 2],
            [ui.quote.stepContact, [payload.name, payload.phone, payload.email].filter(Boolean).join(' · '), 3],
          ].map(([label, value, target]) => (
            <div key={String(label)} className="flex items-start justify-between gap-4 p-4">
              <div>
                <dt className="text-sm text-ink-2">{label}</dt>
                <dd className="mt-0.5 font-semibold">{value || '—'}</dd>
              </div>
              <button type="button" className="text-sm underline" onClick={() => goTo(Number(target))}>
                {ui.quote.edit}
              </button>
            </div>
          ))}
        </dl>
      )}

      {errors._form && (
        <p role="alert" className="field-error mt-6 rounded-card border border-current p-3">
          {errorText(errors._form) ?? ui.quote.err_server}
        </p>
      )}

      <p className="mt-6 text-sm text-ink-2">
        {ui.quote.privacyNote}{' '}
        <Link href={href(privacyPath)} className="underline">
          ↗
        </Link>
      </p>

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <button type="button" className="btn btn-outline" onClick={() => goTo(step - 1)}>
            {ui.quote.back}
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn btn-primary min-w-32" disabled={pending}>
          {step < STEPS.length - 1 ? ui.quote.next : pending ? ui.quote.submitting : ui.quote.submit}
        </button>
      </div>
    </form>
  )
}
