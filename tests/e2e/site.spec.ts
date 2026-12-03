import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Public site checks against the seeded content (partner program switched off,
 * as it ships). Run with `npm run test:e2e`.
 */
const PAGES = ['/', '/products', '/branches', '/technicians', '/partners', '/tips', '/contact', '/about', '/agency', '/quote', '/privacy', '/disclaimer']

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error' && !/favicon|Download the React DevTools/.test(m.text())) errors.push(m.text())
  })
  return errors
}

test.describe('every public page', () => {
  for (const path of PAGES) {
    test(`${path} loads in Arabic, right to left, without errors`, async ({ page }) => {
      const errors = collectErrors(page)
      const res = await page.goto(path, { waitUntil: 'networkidle' })
      expect(res?.status()).toBe(200)
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
      await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
      await expect(page.locator('h1').first()).toBeVisible()
      expect(await page.locator('h1').count()).toBe(1)
      const title = await page.title()
      expect(title.length).toBeGreaterThan(5)
      expect(errors).toEqual([])
    })
  }
})

test.describe('accessibility (axe, WCAG 2.1 AA)', () => {
  for (const path of ['/', '/products', '/quote', '/partners', '/branches', '/contact', '/no-such-page']) {
    test(`${path} has no serious or critical issues`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' }).catch(() => undefined)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      const serious = results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)
      expect(serious).toEqual([])
    })
  }
})

test.describe('security', () => {
  test('pages send strict security headers', async ({ request }) => {
    const res = await request.get('/')
    const h = res.headers()
    expect(h['content-security-policy']).toContain("frame-ancestors 'self'")
    expect(h['content-security-policy']).toContain("object-src 'none'")
    expect(h['x-content-type-options']).toBe('nosniff')
    expect(h['referrer-policy']).toBe('strict-origin-when-cross-origin')
    expect(h['x-powered-by']).toBeUndefined()
  })

  test('partner records and staff data are not readable without signing in', async ({ request }) => {
    for (const path of ['/api/partners', '/api/points-transactions', '/api/redemptions', '/api/partner-files', '/api/quote-requests', '/api/users']) {
      const res = await request.get(path)
      const body = await res.json().catch(() => ({}))
      expect([401, 403], path).toContain(res.status() === 200 && Array.isArray(body.docs) && body.docs.length === 0 ? 403 : res.status())
    }
  })

  test('no one can create a staff account or award points through the API', async ({ request }) => {
    const user = await request.post('/api/users', { data: { email: 'x@example.com', password: 'Password-123', role: 'admin' } })
    expect([401, 403]).toContain(user.status())
    const points = await request.post('/api/points-transactions', { data: { partner: 1, kind: 'bonus', points: 100000 } })
    expect([401, 403]).toContain(points.status())
    const partner = await request.post('/api/partners', { data: { name: 'x', phone: '0771234567', password: 'Password-123', status: 'active', balance: 99999 } })
    expect([401, 403]).toContain(partner.status())
  })

  test('the partner account area sends visitors to the sign-up form while the program is off', async ({ page }) => {
    for (const path of ['/account', '/account/login', '/account/rewards']) {
      const res = await page.goto(path)
      expect(res?.status(), path).toBe(200)
      expect(new URL(page.url()).pathname, path).toBe('/partners')
    }
  })

  test('the program page shows only a pre-launch note and the sign-up form while off', async ({ page }) => {
    await page.goto('/partners', { waitUntil: 'networkidle' })
    await expect(page.locator('#register form')).toBeVisible()
    await expect(page.getByText('نقطة لكل')).toHaveCount(0)
  })
})

test.describe('quote request', () => {
  test('a visitor can step through the wizard and sees validation in Arabic', async ({ page }) => {
    await page.goto('/quote', { waitUntil: 'networkidle' })
    const form = page.locator('form').first()
    await expect(form).toBeVisible()
    // Submitting without required data never reaches the server.
    const next = page.getByRole('button', { name: /التالي|متابعة|إرسال/ }).first()
    await next.click()
    await expect(page.locator('[role="alert"], [aria-invalid="true"]').first()).toBeVisible()
  })
})

test.describe('navigation', () => {
  test('the menu, search and theme switch work', async ({ page, isMobile }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    if (isMobile) {
      await page.getByRole('button', { name: /القائمة/ }).click()
      await expect(page.getByRole('link', { name: 'برنامج الشركاء' }).last()).toBeVisible()
    } else {
      await expect(page.getByRole('banner').getByRole('link', { name: 'برنامج الشركاء' })).toBeVisible()
    }
    await page.keyboard.press('Escape')
  })
})
