'use client'

import type { ReactNode } from 'react'

import { useSite } from '@/components/providers/SiteProvider'

import { errorText } from './messages'

/** Label + control + hint + error, wired with aria attributes. */
export function Field({
  id,
  label,
  hint,
  error,
  children,
  className = '',
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}) {
  const { ui } = useSite()
  const text = errorText(ui, error)
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children}
      {hint && !text && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-2">
          {hint}
        </p>
      )}
      {text && (
        <p id={`${id}-err`} className="field-error">
          {text}
        </p>
      )}
    </div>
  )
}

/** aria props for a control inside <Field>. */
export const describe = (id: string, error?: string, hint?: string) => ({
  id,
  'aria-invalid': Boolean(error) || undefined,
  'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined,
})

export function FormAlert({ code, tone = 'error' }: { code?: string; tone?: 'error' | 'success'; children?: ReactNode }) {
  const { ui } = useSite()
  if (!code) return null
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={tone === 'error' ? 'field-error' : 'rounded-card bg-teal-soft p-3 font-semibold'}>
      {tone === 'error' ? errorText(ui, code) : code}
    </p>
  )
}
