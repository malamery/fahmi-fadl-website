'use client'

import { useSite } from '@/components/providers/SiteProvider'
import { FontSizeControl } from '@/components/ui/client'
import { whatsappHref } from '@/domain/phone'

export function FloatingActions() {
  const { ui, whatsapp, whatsappMessage } = useSite()
  return (
    <div className="floating-actions fixed bottom-[max(1rem,env(safe-area-inset-bottom))] end-4 z-30 flex flex-col items-end gap-3 md:bottom-6 md:end-6" data-no-print>
      <div className="hidden rounded-full border border-line bg-bg/95 p-1 shadow-lg backdrop-blur md:block">
        <FontSizeControl />
      </div>
      <a
        href={whatsappHref(whatsapp, whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex h-14 items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-navy shadow-[0_12px_32px_-8px_rgb(37_211_102/0.7)] transition-transform duration-300 hover:scale-105 active:scale-95 max-md:w-14 max-md:px-0"
        aria-label={ui.common.whatsapp}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.7.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm8.4-18.2A11.8 11.8 0 0 0 1.6 17.9L0 24l6.3-1.6A11.8 11.8 0 0 0 24 12c0-3.2-1.2-6.2-3.6-8.4z" />
        </svg>
        <span className="hidden font-semibold md:inline">{ui.common.whatsapp}</span>
      </a>
    </div>
  )
}
