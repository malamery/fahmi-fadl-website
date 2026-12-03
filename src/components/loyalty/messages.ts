import type { UiStrings } from '@/i18n/ui-defaults'

/** Maps an error code from the server or the schemas to CMS-managed text. */
export function errorText(ui: UiStrings, code: string | undefined): string | null {
  if (!code) return null
  const key = `err_${code}`
  const groups = [ui.account, ui.loyalty, ui.technician, ui.quote] as Record<string, string>[]
  for (const g of groups) if (g[key]) return g[key]
  if (code === 'invalid' || code === 'too_many') return ui.quote.err_required
  return ui.quote.err_server
}
