import Link from 'next/link'

import { defaultsFor } from '@/i18n/ui-defaults'

/**
 * Rendered inside the locale layout. `not-found` receives no params, so it
 * uses the default Arabic microcopy (editable copies live in Interface text).
 */
export default function NotFound() {
  const ui = defaultsFor('ar')
  return (
    <section className="container-ff grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="num text-7xl font-semibold text-link">404</p>
        <h1 className="mt-4 text-3xl">{ui.common.notFoundTitle}</h1>
        <p className="mt-2 text-ink-2">{ui.common.notFoundBody}</p>
        <Link href="/" className="btn btn-primary mt-8">
          {ui.common.backHome}
        </Link>
      </div>
    </section>
  )
}
