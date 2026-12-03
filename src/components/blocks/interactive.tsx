'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'

import { useSite } from '@/components/providers/SiteProvider'
import { AddToOrderButton, CopyButton, PrintButton, ShareButton } from '@/components/ui/client'
import { estimateLitres, MAX_COATS, type CalculatorError } from '@/domain/calculator'
import { findNearest } from '@/domain/geo'
import { interpolate } from '@/domain/numbers'
import { telHref } from '@/domain/phone'

import type { FamilyView, LocationView, SurfaceView } from './views'

/* ------------------------------------------------------------------ */
/* Surface finder — "What do you want to paint?"                       */
/* ------------------------------------------------------------------ */

export function SurfaceFinder({ surfaces, families }: { surfaces: SurfaceView[]; families: FamilyView[] }) {
  const { ui, href } = useSite()
  const [selected, setSelected] = useState<number | null>(null)
  const name = useId()
  const suggested = useMemo(() => {
    const s = surfaces.find((x) => x.id === selected)
    return s ? families.filter((f) => s.familyIds.includes(f.id)) : []
  }, [selected, surfaces, families])
  const current = surfaces.find((x) => x.id === selected)

  return (
    <div className="card p-5 md:p-8">
      <fieldset>
        <legend className="sr-only">{ui.finder.choosePrompt}</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {surfaces.map((s) => (
            <label key={s.id} className="chip cursor-pointer justify-between rounded-card">
              <input type="radio" name={name} value={s.id} className="sr-only" checked={selected === s.id} onChange={() => setSelected(s.id)} />
              <span>{s.label}</span>
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${selected === s.id ? 'bg-teal' : 'bg-line'}`} />
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-6 min-h-16">
        {current ? (
          <div className="rounded-panel bg-surface p-5">
            <p className="font-semibold">{ui.finder.resultTitle}</p>
            {current.hint && <p className="mt-1 text-ink-2">{current.hint}</p>}
            <ul className="mt-4 flex flex-wrap gap-3">
              {suggested.map((f) => (
                <li key={f.id} className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-bg p-2 ps-4">
                  <Link href={href(`/products/${f.slug}`)} className="font-semibold hover:text-teal">
                    {f.name}
                  </Link>
                  <AddToOrderButton item={{ key: `f${f.id}`, label: f.name, familyId: f.id, href: `/products/${f.slug}` }} className="btn btn-outline min-h-9 px-3 text-sm" />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-ink-2">{ui.finder.confirmNote}</p>
          </div>
        ) : (
          <p className="text-ink-2">{ui.finder.choosePrompt}</p>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Paint quantity calculator                                           */
/* ------------------------------------------------------------------ */

export function Calculator({ compact = false }: { compact?: boolean }) {
  const { ui } = useSite()
  const id = useId()
  const [values, setValues] = useState({ area: '', coats: '2', openings: '', coverage: '' })
  const [result, setResult] = useState<ReturnType<typeof estimateLitres> | null>(null)
  const errors = result && !result.ok ? result.errors : []
  const err = (field: string) => errors.find((e) => e.startsWith(field)) as CalculatorError | undefined
  const msg = (e?: CalculatorError) => (e ? (ui.calculator as Record<string, string>)[`err_${e}`] : null)

  const field = (key: 'area' | 'openings' | 'coverage', label: string, hint?: string) => {
    const e = key === 'openings' ? errors.find((x) => x.startsWith('openings')) : err(key)
    return (
      <div>
        <label htmlFor={`${id}-${key}`} className="field-label">
          {label}
        </label>
        <input
          id={`${id}-${key}`}
          inputMode="decimal"
          autoComplete="off"
          className="field num"
          value={values[key]}
          aria-invalid={Boolean(e)}
          aria-describedby={`${id}-${key}-msg`}
          onChange={(ev) => setValues((v) => ({ ...v, [key]: ev.target.value }))}
        />
        <p id={`${id}-${key}-msg`} className={e ? 'field-error' : 'mt-1 text-sm text-ink-2'}>
          {e ? msg(e as CalculatorError) : hint}
        </p>
      </div>
    )
  }

  return (
    <form
      className={`card grid gap-4 p-5 md:p-6 ${compact ? '' : 'md:grid-cols-2'}`}
      onSubmit={(e) => {
        e.preventDefault()
        setResult(estimateLitres(values))
      }}
      noValidate
    >
      {field('area', ui.calculator.area)}
      <div>
        <label htmlFor={`${id}-coats`} className="field-label">
          {ui.calculator.coats}
        </label>
        <select id={`${id}-coats`} className="field num" value={values.coats} onChange={(e) => setValues((v) => ({ ...v, coats: e.target.value }))}>
          {Array.from({ length: MAX_COATS }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      {field('openings', ui.calculator.openings)}
      {field('coverage', ui.calculator.coverage, ui.calculator.coverageHint)}
      <div className={compact ? '' : 'md:col-span-2'}>
        <button type="submit" className="btn btn-primary w-full sm:w-auto">
          {ui.calculator.calculate}
        </button>
        <div aria-live="polite" className="mt-4">
          {result?.ok && (
            <div className="rounded-panel bg-teal-soft p-4">
              <p className="text-xl font-semibold">{interpolate(ui.calculator.result, { litres: result.litres })}</p>
              <p className="text-ink-2">{interpolate(ui.calculator.resultDetail, { area: result.netArea, coats: result.coats })}</p>
              <p className="mt-2 text-sm text-ink-2">{ui.calculator.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------------ */
/* Network overview (HQ, branches, agents)                             */
/* ------------------------------------------------------------------ */

export function NetworkMap({ locations, link }: { locations: LocationView[]; link?: { label: string; href: string } | null }) {
  const { ui, href } = useSite()
  const hq = locations.find((l) => l.type === 'hq')
  const branches = locations.filter((l) => l.type === 'branch')
  const agents = locations.filter((l) => l.type === 'agent')
  const upcoming = locations.filter((l) => l.type === 'upcoming')
  const [selectedId, setSelectedId] = useState<number | null>(hq?.id ?? null)
  const selected = locations.find((l) => l.id === selectedId)

  const node = (l: LocationView, variant: 'hq' | 'branch' | 'agent' | 'upcoming') => (
    <button
      key={l.id}
      type="button"
      aria-pressed={selectedId === l.id}
      onClick={() => setSelectedId(l.id)}
      className={`flex w-full items-center justify-between gap-2 rounded-card px-4 py-2.5 text-start transition-colors ${
        variant === 'hq'
          ? 'bg-navy text-white ring-2 ring-teal ring-offset-2 ring-offset-bg'
          : variant === 'branch'
            ? 'border-2 border-teal bg-bg'
            : 'border-2 border-dashed border-teal/70 bg-bg'
      } ${selectedId === l.id ? 'shadow-md' : ''} hover:bg-teal-soft hover:text-ink`}
    >
      <span className="font-semibold">{variant === 'hq' ? `${l.city} · ${ui.locations.hq}` : variant === 'upcoming' ? l.name : l.city}</span>
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-teal" />
    </button>
  )

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <div className="card p-5 md:p-8">
        {hq && <div className="mx-auto max-w-xs">{node(hq, 'hq')}</div>}
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          <div>
            <p className="mb-3 text-sm text-ink-2">{ui.locations.branchesHeading}</p>
            <div className="space-y-3">{branches.map((l) => node(l, 'branch'))}</div>
          </div>
          <div>
            <p className="mb-3 text-sm text-ink-2">{ui.locations.agentsHeading}</p>
            <div className="space-y-3">
              {agents.map((l) => node(l, 'agent'))}
              {upcoming.map((l) => node(l, 'upcoming'))}
            </div>
          </div>
        </div>
      </div>
      <aside aria-live="polite" className="panel self-start p-5">
        <p className="text-sm text-ink-2">{ui.locations.choose}</p>
        {selected && (
          <>
            <p className="mt-2 text-lg font-semibold">{selected.name}</p>
            <p className="mt-1 text-ink-2">{selected.address ?? selected.notes ?? ui.locations.addressPending}</p>
            {selected.phones[0] && (
              <a href={telHref(selected.phones[0].number) ?? undefined} className="num mt-2 block" dir="ltr">
                {selected.phones[0].number}
              </a>
            )}
          </>
        )}
        {link && (
          <Link href={href(selected && selected.type !== 'upcoming' ? `${link.href}#${selected.slug}` : link.href)} className="link-underline mt-4 inline-block font-semibold">
            {link.label}
          </Link>
        )}
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Branches directory with filter, nearest branch and print            */
/* ------------------------------------------------------------------ */

export function LocationsDirectory({
  locations,
  showFilters,
  showNearest,
}: {
  locations: LocationView[]
  showFilters: boolean
  showNearest: boolean
}) {
  const { ui } = useSite()
  const [city, setCity] = useState<string>('all')
  const [nearest, setNearest] = useState<{ status: 'idle' | 'loading' | 'error' } | { status: 'done'; name: string; km: number; slug: string }>({ status: 'idle' })
  const filterName = useId()
  const active = locations.filter((l) => l.type !== 'upcoming')
  const cities = Array.from(new Set(active.map((l) => l.city)))
  const visible = city === 'all' ? locations : locations.filter((l) => l.city === city)

  const groups: { key: LocationView['type']; title: string }[] = [
    { key: 'hq', title: ui.locations.hq },
    { key: 'branch', title: ui.locations.branchesHeading },
    { key: 'agent', title: ui.locations.agentsHeading },
    { key: 'upcoming', title: ui.locations.upcoming },
  ]

  const locate = () => {
    if (!navigator.geolocation) return setNearest({ status: 'error' })
    setNearest({ status: 'loading' })
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Coordinates stay in the browser; nothing is sent to the server.
        const best = findNearest({ lat: pos.coords.latitude, lng: pos.coords.longitude }, active)
        if (!best) return setNearest({ status: 'error' })
        setNearest({ status: 'done', name: best.item.name, km: Math.round(best.km), slug: best.item.slug })
        setCity(best.item.city)
        document.getElementById(best.item.slug)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      },
      () => setNearest({ status: 'error' }),
      { timeout: 10000, maximumAge: 600000 },
    )
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-3" data-no-print>
        {showFilters && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="sr-only">{ui.locations.filterByCity}</legend>
            {[{ value: 'all', label: ui.locations.all }, ...cities.map((c) => ({ value: c, label: c }))].map((o) => (
              <label key={o.value} className="chip cursor-pointer">
                <input type="radio" name={filterName} className="sr-only" checked={city === o.value} onChange={() => setCity(o.value)} />
                {o.label}
              </label>
            ))}
          </fieldset>
        )}
        <div className="ms-auto flex gap-2">
          {showNearest && (
            <button type="button" className="btn btn-outline" onClick={locate} disabled={nearest.status === 'loading'}>
              {nearest.status === 'loading' ? ui.locations.locating : ui.locations.nearest}
            </button>
          )}
          <PrintButton label={ui.locations.printList} />
        </div>
      </div>
      <p aria-live="polite" className="mb-6 empty:hidden" data-no-print>
        {nearest.status === 'done' && interpolate(ui.locations.nearestResult, { name: nearest.name, km: nearest.km })}
        {nearest.status === 'error' && <span className="text-ink-2">{ui.locations.nearestError}</span>}
      </p>

      {groups.map(({ key, title }) => {
        const list = visible.filter((l) => l.type === key)
        if (list.length === 0) return null
        return (
          <section key={key} className="mb-10">
            <h2 className="mb-4 text-xl">{title}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {list.map((l) => (
                <article
                  key={l.id}
                  id={l.slug}
                  className={`card scroll-mt-28 p-5 target:border-teal target:ring-2 target:ring-teal ${l.type === 'upcoming' ? 'border-dashed' : ''} ${nearest.status === 'done' && nearest.slug === l.slug ? 'border-teal ring-2 ring-teal' : ''}`}
                >
                  <p className="text-sm font-semibold text-teal-ink">
                    {l.type === 'hq' ? ui.locations.hq : l.type === 'agent' ? ui.locations.agent : l.type === 'upcoming' ? ui.locations.upcoming : ui.locations.branch}
                  </p>
                  <h3 className="mt-1 text-xl">{l.type === 'upcoming' ? l.name : l.city}</h3>
                  {l.type !== 'upcoming' && <p className="text-ink-2">{l.name}</p>}
                  {l.type !== 'upcoming' && (
                    <dl className="mt-4 space-y-2 text-sm">
                      <div>
                        <dt className="sr-only">{ui.common.address}</dt>
                        <dd>{l.address || <span className="text-ink-2">{ui.locations.addressPending}</span>}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold">{ui.common.phone}</dt>
                        <dd>
                          {l.phones.length > 0 ? (
                            l.phones.map((p) => (
                              <a key={p.number} href={telHref(p.number) ?? undefined} className="num block hover:text-teal" dir="ltr">
                                {p.number}
                                {p.label ? ` · ${p.label}` : ''}
                              </a>
                            ))
                          ) : (
                            <span className="text-ink-2">{ui.locations.phonePending}</span>
                          )}
                        </dd>
                      </div>
                      {l.hours.length > 0 && (
                        <div>
                          <dt className="font-semibold">{ui.common.hours}</dt>
                          {l.hours.map((h) => (
                            <dd key={h.days}>
                              {h.days}: <span className="num">{h.time}</span>
                            </dd>
                          ))}
                        </div>
                      )}
                    </dl>
                  )}
                  {l.notes && <p className="mt-3 text-sm text-ink-2">{l.notes}</p>}
                  {l.type !== 'upcoming' && (
                    <div className="mt-4 flex flex-wrap gap-2" data-no-print>
                      {l.mapsUrl && (
                        <a href={l.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline min-h-9 px-3 text-sm">
                          {ui.common.openInMaps}
                        </a>
                      )}
                      {l.address && <CopyButton text={`${l.name} — ${l.address}`} className="btn btn-outline min-h-9 px-3 text-sm" />}
                      <ShareButton title={l.name} path={`/branches#${l.slug}`} className="btn btn-outline min-h-9 px-3 text-sm" />
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}
