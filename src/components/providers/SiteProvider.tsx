'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { localizeHref, type Locale } from '@/i18n/config'
import type { UiStrings } from '@/i18n/ui-defaults'

export type SiteContextValue = {
  locale: Locale
  ui: UiStrings
  quotePath: string
  privacyPath: string
  whatsapp: string | null
  whatsappMessage: string
  siteName: string
}

export type OrderItem = { key: string; label: string; familyId?: number; href?: string }

type OrderListValue = {
  items: OrderItem[]
  has: (key: string) => boolean
  add: (item: OrderItem) => void
  remove: (key: string) => void
  toggle: (item: OrderItem) => void
  clear: () => void
  open: boolean
  setOpen: (open: boolean) => void
}

const SiteContext = createContext<(SiteContextValue & { href: (path: string) => string }) | null>(null)
const OrderListContext = createContext<OrderListValue | null>(null)

const STORAGE_KEY = 'ff-order'

function readStored(): OrderItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.key === 'string' && typeof i.label === 'string').slice(0, 30)
      : []
  } catch {
    return []
  }
}

export function SiteProvider({ value, children }: { value: SiteContextValue; children: ReactNode }) {
  const [items, setItems] = useState<OrderItem[]>([])
  const [open, setOpen] = useState(false)

  // Hydrate the order list after mount (localStorage is browser-only).
  useEffect(() => setItems(readStored()), [])
  // Partner referral links (?p=FF-XXXXXX) on any page: remember who sent this visitor.
  // First touch wins; the server decides whether the click is still within the window.
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get('p')
      if (code && /^[A-Za-z0-9-]{4,16}$/.test(code) && !localStorage.getItem(REF_KEY)) {
        localStorage.setItem(REF_KEY, JSON.stringify({ code: code.toUpperCase(), at: Date.now() }))
      }
    } catch {
      /* storage blocked */
    }
  }, [])

  const persist = useCallback((next: OrderItem[]) => {
    setItems(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      /* private mode: keep in memory only */
    }
  }, [])

  const order = useMemo<OrderListValue>(
    () => ({
      items,
      has: (key) => items.some((i) => i.key === key),
      add: (item) => (items.some((i) => i.key === item.key) ? undefined : persist([...items, item])),
      remove: (key) => persist(items.filter((i) => i.key !== key)),
      toggle: (item) =>
        items.some((i) => i.key === item.key) ? persist(items.filter((i) => i.key !== item.key)) : persist([...items, item]),
      clear: () => persist([]),
      open,
      setOpen,
    }),
    [items, open, persist],
  )

  const site = useMemo(() => ({ ...value, href: (path: string) => localizeHref(path, value.locale) }), [value])

  return (
    <SiteContext.Provider value={site}>
      <OrderListContext.Provider value={order}>{children}</OrderListContext.Provider>
    </SiteContext.Provider>
  )
}

const REF_KEY = 'ff-ref'

/** The partner referral remembered from a ?p= link, if any. */
export function readReferral(): { code: string; at: number } | undefined {
  try {
    const raw = localStorage.getItem(REF_KEY)
    if (!raw) return undefined
    const v = JSON.parse(raw) as { code?: unknown; at?: unknown }
    return typeof v.code === 'string' && typeof v.at === 'number' ? { code: v.code, at: v.at } : undefined
  } catch {
    return undefined
  }
}

export function useSite() {
  const ctx = useContext(SiteContext)
  if (!ctx) throw new Error('useSite must be used inside <SiteProvider>')
  return ctx
}

export function useOrderList() {
  const ctx = useContext(OrderListContext)
  if (!ctx) throw new Error('useOrderList must be used inside <SiteProvider>')
  return ctx
}
