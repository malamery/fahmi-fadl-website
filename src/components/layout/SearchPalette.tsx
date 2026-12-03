'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { useSite } from '@/components/providers/SiteProvider'
import { searchEntries, type SearchEntry } from '@/domain/search'

export type SearchPaletteProps = { open: boolean; onClose: () => void; entries: SearchEntry[] }

const GROUP_ICON: Record<SearchEntry['group'], string> = {
  family: 'catalog',
  product: 'datasheet',
  article: 'quotation',
  page: 'distribution',
  location: 'location',
}

export function SearchPalette({ open, onClose, entries }: SearchPaletteProps) {
  const { ui, href } = useSite()
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const results = useMemo(() => searchEntries(entries, query), [entries, query])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQuery('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (!open && d.open) d.close()
  }, [open])

  const go = (entry: SearchEntry) => {
    onClose()
    router.push(href(entry.href))
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === dialogRef.current && onClose()}
      className="m-auto mt-[10vh] w-[min(640px,92vw)] rounded-panel border border-line bg-bg p-0 text-ink shadow-2xl backdrop:bg-navy/60 backdrop:backdrop-blur-sm"
      aria-label={ui.common.search}
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-ink-2">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={results[active] ? `sr-${results[active].id}` : undefined}
          value={query}
          maxLength={80}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setActive((a) => Math.min(a + 1, results.length - 1))
            } else if (e.key === 'ArrowUp') {
              e.preventDefault()
              setActive((a) => Math.max(a - 1, 0))
            } else if (e.key === 'Enter' && results[active]) {
              e.preventDefault()
              go(results[active])
            }
          }}
          placeholder={ui.common.searchPlaceholder}
          className="h-14 w-full bg-transparent text-lg outline-none"
        />
        <button type="button" onClick={onClose} className="rounded border border-line px-2 py-0.5 text-xs text-ink-2">
          Esc
        </button>
      </div>
      <ul id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
        {query && results.length === 0 && <li className="p-6 text-center text-ink-2">{ui.common.noResults}</li>}
        {results.map((r, i) => (
          <li
            key={r.id}
            id={`sr-${r.id}`}
            role="option"
            aria-selected={i === active}
            onMouseEnter={() => setActive(i)}
            onClick={() => go(r)}
            className={`flex cursor-pointer items-center gap-3 rounded-card px-3 py-2.5 ${i === active ? 'bg-teal-soft' : ''}`}
          >
            <img src={`/icons/${GROUP_ICON[r.group]}.svg`} alt="" width={20} height={20} className="icon-light" />
            <img src={`/icons/${GROUP_ICON[r.group]}-dark.svg`} alt="" width={20} height={20} className="icon-dark" />
            <span className="font-semibold">{r.title}</span>
          </li>
        ))}
      </ul>
    </dialog>
  )
}
