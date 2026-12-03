'use client'

import { useField, useFormFields } from '@payloadcms/ui'
import { useEffect } from 'react'

import { phoneKey } from '@/domain/loyalty'

/** Keeps the (hidden) sign-in name equal to the mobile number while staff type it. */
export function PhoneToUsername() {
  const phone = useFormFields(([fields]) => fields.phone?.value as string | undefined)
  const { value, setValue } = useField<string>({ path: 'username' })
  useEffect(() => {
    const key = phoneKey(phone)
    if (key && key !== value) setValue(key)
  }, [phone, value, setValue])
  return null
}
