'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'

import { useOrderList, useSite } from '@/components/providers/SiteProvider'

export function OrderDrawer() {
  const { ui, href, quotePath } = useSite()
  const order = useOrderList()
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (order.open && !d.open) d.showModal()
    if (!order.open && d.open) d.close()
  }, [order.open])

  return (
    <dialog
      ref={ref}
      onClose={() => order.setOpen(false)}
      onClick={(e) => e.target === ref.current && order.setOpen(false)}
      aria-labelledby="order-title"
      className="fixed inset-y-0 end-0 start-auto m-0 h-full max-h-none w-[min(420px,100vw)] bg-bg p-0 text-ink shadow-2xl backdrop:bg-navy/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-line p-5">
          <h2 id="order-title" className="text-xl">
            {ui.orderList.title}
          </h2>
          <button type="button" onClick={() => order.setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface" aria-label={ui.common.close}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {order.items.length === 0 ? (
            <p className="text-ink-2">{ui.orderList.empty}</p>
          ) : (
            <ul className="space-y-2">
              {order.items.map((item) => (
                <li key={item.key} className="flex items-center justify-between gap-3 rounded-card border border-line p-3">
                  {item.href ? (
                    <Link href={href(item.href)} onClick={() => order.setOpen(false)} className="font-semibold hover:text-teal">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="font-semibold">{item.label}</span>
                  )}
                  <button type="button" onClick={() => order.remove(item.key)} className="text-sm text-ink-2 underline hover:text-ink">
                    {ui.orderList.remove}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-line p-5">
          <Link href={href(quotePath)} onClick={() => order.setOpen(false)} className="btn btn-primary w-full">
            {ui.orderList.checkout}
          </Link>
        </div>
      </div>
    </dialog>
  )
}
