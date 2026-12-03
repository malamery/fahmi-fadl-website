/** Western digits in both languages, matching the rest of the site. */
export const formatNumber = (n: number | null | undefined, locale: string) =>
  new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en').format(n ?? 0)

export const formatDate = (iso: string | null | undefined, locale: string) =>
  iso ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)) : ''
