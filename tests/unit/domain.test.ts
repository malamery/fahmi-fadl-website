import { describe, expect, it } from 'vitest'

import { estimateLitres } from '@/domain/calculator'
import { distanceKm, findNearest, mapsUrl } from '@/domain/geo'
import { fieldErrors, makeReference, quoteRequestSchema, summarizeQuote } from '@/domain/leads'
import { interpolate, parseDecimal, round, toWesternDigits } from '@/domain/numbers'
import { isPlausiblePhone, normalizePhone, telHref, whatsappHref } from '@/domain/phone'
import { normalizeForSearch, searchEntries, type SearchEntry } from '@/domain/search'
import { computeFacts, fillTokens, fillTokensDeep } from '@/domain/tokens'
import { safeHref, safeWebUrl } from '@/domain/urls'
import { localizeHref, stripLocale } from '@/i18n/config'
import { defaultsFor, mergeUi, uiDefaults, uiGlobalSlug } from '@/i18n/ui-defaults'

describe('numbers', () => {
  it('reads Arabic-Indic digits and separators', () => {
    expect(toWesternDigits('٠١٢٣٤٥٦٧٨٩ ۰۱۲')).toBe('0123456789 012')
    expect(parseDecimal('١٢٫٥')).toBe(12.5)
    expect(parseDecimal('12,5')).toBe(12.5)
    expect(parseDecimal(' 40 ')).toBe(40)
    expect(parseDecimal('')).toBeNull()
    expect(parseDecimal('12a')).toBeNull()
    expect(parseDecimal('-3')).toBeNull()
  })
  it('rounds without float artefacts and fills templates', () => {
    expect(round(1.005, 2)).toBe(1.01)
    expect(interpolate('{n} litres, {missing}', { n: 4 })).toBe('4 litres, {missing}')
  })
})

describe('calculator', () => {
  it('computes litres from net area, coats and coverage', () => {
    expect(estimateLitres({ area: '100', openings: '10', coats: 2, coverage: '12' })).toEqual({ ok: true, litres: 15, netArea: 90, coats: 2 })
    expect(estimateLitres({ area: '١٠٠', coats: '2', coverage: '10' })).toMatchObject({ ok: true, litres: 20 })
  })
  it('never guesses coverage and reports every problem', () => {
    expect(estimateLitres({ area: '', coats: 9, coverage: '' })).toEqual({ ok: false, errors: ['area_required', 'coats_invalid', 'coverage_required'] })
    expect(estimateLitres({ area: '10', openings: '10', coats: 1, coverage: '5' })).toEqual({ ok: false, errors: ['openings_too_large'] })
    expect(estimateLitres({ area: '-1', openings: 'x', coats: 1.5, coverage: '0' })).toMatchObject({ ok: false, errors: ['area_invalid', 'coats_invalid', 'openings_invalid', 'coverage_invalid'] })
  })
})

describe('phone', () => {
  it('keeps numbers as typed, minus formatting', () => {
    expect(normalizePhone('05445333')).toBe('05445333')
    expect(normalizePhone('+967 5 445 333')).toBe('+9675445333')
    expect(normalizePhone('00967 77')).toBe('+96777')
    expect(isPlausiblePhone('123')).toBe(false)
    expect(isPlausiblePhone('05445333')).toBe(true)
    expect(telHref('05445333')).toBe('tel:05445333')
    expect(telHref('')).toBeNull()
  })
  it('never invents a country code for WhatsApp', () => {
    expect(whatsappHref('+967 77 123 4567', 'مرحبا')).toBe('https://wa.me/967771234567?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7')
    expect(whatsappHref('0771234567')).toBe('https://wa.me/')
  })
})

describe('search', () => {
  const entries: SearchEntry[] = [
    { id: '1', title: 'دهانات داخلية', href: '/a', group: 'family' },
    { id: '2', title: 'عزل الأسطح', href: '/b', group: 'family', text: 'مانع تسرب للماء' },
    { id: '3', title: 'ورنيش', href: '/c', group: 'product', text: 'دهانات خشب' },
  ]
  it('ignores diacritics and letter variants', () => {
    expect(normalizeForSearch('الأسطُح  ة')).toBe('الاسطح ه')
    expect(searchEntries(entries, 'اسطح').map((e) => e.id)).toEqual(['2'])
  })
  it('ranks title matches above body matches', () => {
    expect(searchEntries(entries, 'دهانات').map((e) => e.id)).toEqual(['1', '3'])
    expect(searchEntries(entries, '   ')).toEqual([])
  })
})

describe('geo', () => {
  it('finds the nearest location with coordinates', () => {
    const seiyun = { lat: 15.94, lng: 48.79 }
    const near = findNearest(seiyun, [{ geo: null }, { geo: { lat: 16.05, lng: 49.0 }, n: 'Tarim' }, { geo: { lat: 14.54, lng: 49.12 }, n: 'Mukalla' }])
    expect(near?.item).toMatchObject({ n: 'Tarim' })
    expect(distanceKm(seiyun, seiyun)).toBe(0)
  })
  it('builds safe map links only', () => {
    expect(mapsUrl({ url: 'https://maps.app.goo.gl/x' })).toBe('https://maps.app.goo.gl/x')
    expect(mapsUrl({ url: 'javascript:alert(1)', query: 'Seiyun' })).toContain('query=Seiyun')
    expect(mapsUrl({ geo: { lat: 1, lng: 2 } })).toContain('query=1,2')
    expect(mapsUrl({})).toBeNull()
  })
})

describe('link safety', () => {
  it('lets site paths, anchors, web, mail and phone links through', () => {
    for (const ok of ['/quote', '#register', 'https://x.com', 'HTTP://x.com', 'mailto:a@b.c', 'tel:05445333']) expect(safeHref(ok)).toBe(ok)
  })
  it('neutralises script and data links, including disguised ones', () => {
    for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'java\tscript:alert(1)', '\u0001javascript:x', 'data:text/html,x', 'vbscript:x', 'quote']) {
      expect(safeHref(bad)).toBe('#')
    }
    expect(safeHref('//evil.com')).toBe('https://evil.com')
    expect(safeWebUrl('mailto:a@b.c')).toBeNull()
    expect(safeWebUrl('https://facebook.com/x')).toBe('https://facebook.com/x')
  })
  it('localised links keep the guard', () => {
    expect(localizeHref('javascript:alert(1)', 'en')).toBe('#')
    expect(localizeHref('/products', 'ar')).toBe('/products')
    expect(localizeHref('/products', 'en')).toBe('/en/products')
    expect(localizeHref('/', 'en')).toBe('/en')
    expect(localizeHref(null, 'ar')).toBe('/')
    expect(localizeHref('https://x.com', 'en')).toBe('https://x.com')
    expect(stripLocale('/en/products')).toBe('/products')
    expect(stripLocale('/en')).toBe('/')
    expect(stripLocale('/english')).toBe('/english')
  })
})

describe('live facts', () => {
  it('counts branches and agents from locations', () => {
    const facts = computeFacts({ locationTypes: ['hq', 'branch', 'branch', 'agent', 'upcoming', null], familyCount: 7, foundedYear: 2003, now: new Date('2026-06-01') })
    expect(facts).toEqual({ branches: 2, agents: 1, locations: 4, families: 7, founded: 2003, years: 23 })
  })
  it('fills tokens in text but not in links or ids', () => {
    const facts = { branches: 4, agents: 12 }
    expect(fillTokens('{branches} فروع و{agents} وكيلًا و{unknown}', facts)).toBe('4 فروع و12 وكيلًا و{unknown}')
    expect(fillTokens('{founded}', {})).toBe('{founded}')
    const deep = fillTokensDeep({ title: '{branches}', href: '/b?{branches}', items: [{ id: '{agents}', text: '{agents}' }] }, facts)
    expect(deep).toEqual({ title: '4', href: '/b?{branches}', items: [{ id: '{agents}', text: '12' }] })
  })
})

describe('quote requests', () => {
  const valid = { items: [{ label: 'Interior' }], projectType: 'Villa', city: 'Seiyun', name: 'Ali', phone: '0771234567' }
  it('accepts a minimal request and fills defaults', () => {
    const r = quoteRequestSchema.parse(valid)
    expect(r).toMatchObject({ preferredChannel: 'whatsapp', locale: 'ar', details: '', website: '' })
  })
  it('keeps campaign tags and customer type, dropping empty tags', () => {
    const r = quoteRequestSchema.parse({ ...valid, customerType: 'painter', utmSource: ' facebook ', utmMedium: '', utmCampaign: undefined })
    expect(r).toMatchObject({ customerType: 'painter', utmSource: 'facebook', utmMedium: undefined })
    expect(quoteRequestSchema.safeParse({ ...valid, customerType: 'robot' }).success).toBe(false)
  })
  it('reports field codes, one per field', () => {
    const r = quoteRequestSchema.safeParse({ ...valid, items: [], phone: '12', email: 'x' })
    expect(r.success).toBe(false)
    expect(fieldErrors(r.error!)).toMatchObject({ phone: 'invalid_phone', email: 'invalid_email', items: 'items_required' })
  })
  it('makes readable references and summaries', () => {
    expect(makeReference('Q', new Date('2026-12-02T00:00:00Z'), () => 0)).toBe('Q-261202-AAAA')
    const text = summarizeQuote(quoteRequestSchema.parse(valid), 'Q-1', { reference: 'Ref', name: 'Name', city: 'City', projectType: 'Type', items: 'Items', details: 'Details' })
    expect(text.split('\n')).toEqual(['Ref: Q-1', 'Name: Ali', 'City: Seiyun', 'Type: Villa', 'Items: Interior'])
  })
})

describe('interface text', () => {
  it('CMS text wins, blanks fall back to the defaults', () => {
    const merged = mergeUi('ar', { common: { close: 'اغلق', menu: '   ' }, bogus: { x: 'y' } }) as unknown as Record<string, Record<string, string>>
    const defaults = defaultsFor('ar') as unknown as Record<string, Record<string, string>>
    expect(merged.common.close).toBe('اغلق')
    expect(merged.common.menu).toBe(defaults.common.menu)
    expect(merged.bogus).toBeUndefined()
  })
  it('every key has both languages and every group fits in one database row', () => {
    for (const [group, entries] of Object.entries(uiDefaults)) {
      const pairs = Object.values(entries) as { ar: string; en: string }[]
      expect(pairs.length, group).toBeLessThan(95)
      for (const p of pairs) {
        expect(p.ar.trim(), group).not.toBe('')
        expect(p.en.trim(), group).not.toBe('')
      }
    }
    expect(uiGlobalSlug('orderList')).toBe('ui-order-list')
  })
})
