'use client'

import { useRowLabel } from '@payloadcms/ui'

/**
 * Array rows show what they hold (a tier's name, a question, a step title)
 * instead of "Row 01", so editors can find the row they want at a glance.
 */
export function NamedRowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const pick = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
  const text = pick(data?.name) ?? pick(data?.title) ?? pick(data?.question) ?? pick(data?.label) ?? pick(data?.key)
  const number = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{text ? `${number} · ${text}` : number}</span>
}
