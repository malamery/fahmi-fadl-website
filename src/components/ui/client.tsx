'use client'

import { useEffect, useState } from 'react'

import { useOrderList, useSite, type OrderItem } from '@/components/providers/SiteProvider'

export function CopyButton({ text, className = 'btn btn-outline text-sm' }: { text: string; className?: string }) {
  const { ui } = useSite()
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setDone(true)
          setTimeout(() => setDone(false), 1800)
        } catch {
          /* clipboard blocked: ignore */
        }
      }}
    >
      <span aria-live="polite">{done ? ui.common.copied : ui.common.copy}</span>
    </button>
  )
}

export function ShareButton({ title, path, className = 'btn btn-outline text-sm' }: { title: string; path: string; className?: string }) {
  const { ui, href } = useSite()
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const url = new URL(href(path), window.location.origin).toString()
        if (navigator.share) {
          await navigator.share({ title, url }).catch(() => undefined)
          return
        }
        await navigator.clipboard?.writeText(url).catch(() => undefined)
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      }}
    >
      <span aria-live="polite">{copied ? ui.common.copied : ui.common.share}</span>
    </button>
  )
}

export function PrintButton({ label, className = 'btn btn-outline' }: { label?: string; className?: string }) {
  const { ui } = useSite()
  return (
    <button type="button" className={className} onClick={() => window.print()} data-no-print>
      {label ?? ui.common.print}
    </button>
  )
}

export function AddToOrderButton({ item, className = 'btn btn-outline' }: { item: OrderItem; className?: string }) {
  const { ui } = useSite()
  const order = useOrderList()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const inList = mounted && order.has(item.key)
  return (
    <button type="button" className={className} aria-pressed={inList} onClick={() => order.toggle(item)}>
      <span aria-hidden="true">{inList ? '✓' : '+'}</span>
      {inList ? ui.orderList.added : ui.orderList.add}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Theme & font size (persisted in localStorage, applied pre-paint)    */
/* ------------------------------------------------------------------ */

type ThemePref = 'light' | 'dark' | 'system'

function applyTheme(pref: ThemePref) {
  const dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
}

export function ThemeToggle() {
  const { ui } = useSite()
  const [pref, setPref] = useState<ThemePref>('system')
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('ff-theme') ?? '"system"')
      if (stored === 'light' || stored === 'dark' || stored === 'system') setPref(stored)
    } catch {
      /* ignore */
    }
  }, [])
  const choose = (p: ThemePref) => {
    setPref(p)
    applyTheme(p)
    try {
      localStorage.setItem('ff-theme', JSON.stringify(p))
    } catch {
      /* ignore */
    }
  }
  const options: { value: ThemePref; label: string; icon: string }[] = [
    { value: 'light', label: ui.common.themeLight, icon: 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z' },
    { value: 'dark', label: ui.common.themeDark, icon: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' },
    { value: 'system', label: ui.common.themeSystem, icon: 'M3 5h18v11H3zM8 20h8M12 16v4' },
  ]
  return (
    <div role="radiogroup" aria-label={ui.common.theme} className="inline-flex rounded-full border border-line p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={pref === o.value}
          title={o.label}
          onClick={() => choose(o.value)}
          className={`grid h-8 w-8 place-items-center rounded-full transition-colors ${pref === o.value ? 'bg-primary text-on-primary' : 'text-ink-2 hover:text-ink'}`}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={o.icon} />
          </svg>
          <span className="sr-only">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export function FontSizeControl({ className = '' }: { className?: string }) {
  const { ui } = useSite()
  const [level, setLevel] = useState(0)
  useEffect(() => {
    const v = Number(document.documentElement.dataset.fs ?? 0)
    setLevel(Number.isFinite(v) ? v : 0)
  }, [])
  const set = (next: number) => {
    const v = Math.max(0, Math.min(2, next))
    setLevel(v)
    if (v) document.documentElement.dataset.fs = String(v)
    else delete document.documentElement.dataset.fs
    try {
      localStorage.setItem('ff-fs', JSON.stringify(v))
    } catch {
      /* ignore */
    }
  }
  return (
    <div role="group" aria-label={ui.common.fontSize} className={`inline-flex items-center gap-1 ${className}`}>
      <button type="button" className="grid h-9 min-w-9 place-items-center rounded-full border border-line px-2 text-sm font-semibold disabled:opacity-40" onClick={() => set(level - 1)} disabled={level === 0}>
        {ui.common.fontSmaller}
      </button>
      <button type="button" className="grid h-9 min-w-9 place-items-center rounded-full border border-line px-2 text-sm font-semibold disabled:opacity-40" onClick={() => set(level + 1)} disabled={level === 2}>
        {ui.common.fontLarger}
      </button>
    </div>
  )
}
