'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { useOrderList, useSite } from '@/components/providers/SiteProvider'
import { BrandIcon } from '@/components/ui/primitives'
import { ThemeToggle } from '@/components/ui/client'
import { stripLocale } from '@/i18n/config'

import { SearchPalette, type SearchPaletteProps } from './SearchPalette'

export type NavItem = { label: string; href: string; menu: 'none' | 'families' }
export type FamilyLink = { name: string; slug: string; icon?: string | null; summary?: string | null }

type Props = {
  nav: NavItem[]
  families: FamilyLink[]
  menuFooter: { label: string; href: string }[]
  cta: { label?: string | null; href?: string | null }
  logo: { light: string; dark: string; alt: string }
  languageSwitch: boolean
  /** Partner account entry, shown only when the loyalty program is visible. */
  account: boolean
  search: SearchPaletteProps['entries']
}

function useIsActive() {
  const pathname = stripLocale(usePathname() || '/')
  return (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))
}

export function HeaderBar({ nav, families, menuFooter, cta, logo, languageSwitch, account, search }: Props) {
  const { ui, href, locale } = useSite()
  const order = useOrderList()
  const isActive = useIsActive()
  const pathname = usePathname()
  const neutral = stripLocale(pathname || '/')
  const altLocaleHref = languageSwitch ? (locale === 'ar' ? (neutral === '/' ? '/en' : `/en${neutral}`) : neutral) : null
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [count, setCount] = useState(0)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => setCount(order.items.length), [order.items.length])
  // Close menus on navigation.
  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [pathname])
  // Ctrl/Cmd + K opens search; Escape closes menus.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setMobileOpen(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
    }
  }, [])
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
  }, [mobileOpen])

  const linkClass = (active: boolean) =>
    `relative whitespace-nowrap py-2 font-semibold transition-colors hover:text-teal ${active ? 'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-teal' : ''}`

  return (
    <header data-site-header className="sticky top-0 z-40 border-b border-line/50 bg-bg/85 backdrop-blur-xl backdrop-saturate-150 supports-[backdrop-filter]:bg-bg/70">
      <div className="container-ff flex h-16 items-center gap-3 md:h-[76px] md:gap-4">
        <Link href={href('/')} className="shrink-0" aria-label={logo.alt}>
          <img src={logo.light} alt={logo.alt} width={132} height={58} className="icon-light h-10 w-auto md:h-12" />
          <img src={logo.dark} alt="" aria-hidden="true" width={132} height={58} className="icon-dark h-10 w-auto md:h-12" />
        </Link>

        <nav aria-label={ui.common.menu} className="ms-6 hidden items-center gap-6 lg:flex">
          {nav.map((item) =>
            item.menu === 'families' ? (
              <div key={item.href} className="relative" ref={menuRef}>
                <button
                  type="button"
                  className={`${linkClass(isActive(item.href))} inline-flex items-center gap-1`}
                  aria-expanded={menuOpen}
                  aria-controls="families-menu"
                  onClick={() => setMenuOpen((v) => !v)}
                >
                  {item.label}
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`}>
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                {menuOpen && (
                  <div id="families-menu" className="absolute start-0 top-full mt-4 w-[min(760px,90vw)] rounded-[1.75rem] border border-line/70 bg-bg/95 p-4 shadow-[0_30px_80px_-20px_rgb(18_19_40/0.35)] backdrop-blur-xl">
                    <ul className="grid gap-1 sm:grid-cols-2">
                      {families.map((f) => (
                        <li key={f.slug}>
                          <Link href={href(`/products/${f.slug}`)} className="flex items-start gap-3 rounded-card p-3 transition-colors hover:bg-surface">
                            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-card bg-surface">
                              <BrandIcon name={f.icon} size={22} />
                            </span>
                            <span>
                              <span className="block font-semibold">{f.name}</span>
                              {f.summary && <span className="line-clamp-1 text-sm text-ink-2">{f.summary}</span>}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {menuFooter.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-4 border-t border-line pt-3 text-sm font-semibold">
                        {menuFooter.map((l) => (
                          <Link key={l.href} href={href(l.href)} className="link-underline">
                            {l.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={href(item.href)} className={linkClass(isActive(item.href))} aria-current={isActive(item.href) ? 'page' : undefined}>
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 items-center gap-2 rounded-full px-3 text-ink-2 hover:text-ink"
            aria-keyshortcuts="Control+K Meta+K"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <span className="sr-only">{ui.common.search}</span>
            <kbd className="num hidden rounded border border-line px-1.5 text-xs xl:inline">Ctrl K</kbd>
          </button>

          <button
            type="button"
            onClick={() => order.setOpen(true)}
            className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
            aria-label={`${ui.orderList.open} (${count})`}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1Z" />
              <path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2M8 12h8M8 16h5" />
            </svg>
            {count > 0 && (
              <span className="num absolute -end-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-teal px-1 text-[11px] font-semibold text-navy">
                {count}
              </span>
            )}
          </button>

          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          {altLocaleHref && (
            <a href={altLocaleHref} hrefLang={locale === 'ar' ? 'en' : 'ar'} className="hidden px-2 text-sm font-semibold hover:text-teal md:inline">
              {ui.common.otherLanguage}
            </a>
          )}

          {account && (
            <a
              href={href('/account')}
              className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface"
              aria-label={ui.loyalty.nav_account}
              title={ui.loyalty.nav_account}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </a>
          )}

          {cta.label && cta.href && (
            <Link href={href(cta.href)} className="btn btn-primary hidden sm:inline-flex">
              {cta.label}
            </Link>
          )}

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={ui.common.menu}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {mobileOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-bg/95 backdrop-blur-xl lg:hidden">
          <nav aria-label={ui.common.menu} className="container-ff flex flex-col py-4">
            {nav.map((item) => (
              <div key={item.href} className="border-b border-line">
                <Link href={href(item.href)} className="block py-4 text-xl font-semibold" aria-current={isActive(item.href) ? 'page' : undefined}>
                  {item.label}
                </Link>
                {item.menu === 'families' && (
                  <ul className="grid grid-cols-2 gap-2 pb-4">
                    {families.map((f) => (
                      <li key={f.slug}>
                        <Link href={href(`/products/${f.slug}`)} className="flex items-center gap-2 rounded-2xl bg-surface p-3 text-sm">
                          <BrandIcon name={f.icon} size={18} />
                          {f.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-4 py-6">
              <ThemeToggle />
              {altLocaleHref && (
                <a href={altLocaleHref} className="font-semibold">
                  {ui.common.otherLanguage}
                </a>
              )}
            </div>
            {account && (
              <a href={href('/account')} className="btn btn-outline mb-3 w-full">
                {ui.loyalty.nav_account}
              </a>
            )}
            {cta.label && cta.href && (
              <Link href={href(cta.href)} className="btn btn-primary w-full">
                {cta.label}
              </Link>
            )}
          </nav>
        </div>
      )}

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} entries={search} />
    </header>
  )
}
