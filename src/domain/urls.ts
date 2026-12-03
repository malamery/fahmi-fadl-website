/**
 * Links typed into the CMS are shown to every visitor, so only safe kinds pass:
 * site paths, in-page anchors, http(s), mailto and tel. Anything else
 * (javascript:, data:, vbscript:, …) becomes "#" so a mistyped or malicious
 * link can never run script in a visitor's browser.
 */
const SAFE = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i

export function safeHref(raw: string | null | undefined): string {
  if (!raw) return '#'
  // Browsers drop tabs and newlines anywhere in a URL and control characters
  // or spaces at the start ("java\tscript:" still runs), so check what they see.
  const href = raw.replace(/[\t\n\r]/g, '').replace(/^[\u0000-\u0020]+/, '').trimEnd()
  if (href.startsWith('//')) return `https:${href}`
  return SAFE.test(href) ? href : '#'
}

/** For fields that must be a web address (social profiles, map links). */
export function safeWebUrl(raw: string | null | undefined): string | null {
  if (!raw) return null
  const href = safeHref(raw)
  return /^https?:\/\//i.test(href) ? href : null
}
