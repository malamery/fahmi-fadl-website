import Image from 'next/image'

import type { Media } from '@/payload-types'

type Props = {
  media?: Media | number | null
  sizes?: string
  className?: string
  priority?: boolean
  fill?: boolean
}

/**
 * Payload prefixes local files with serverURL. Strip our own origin so
 * next/image treats them as local files instead of an unknown remote host.
 */
function imageSrc(url: string): string {
  const origin = process.env.NEXT_PUBLIC_SITE_URL
  if (origin && url.startsWith(origin)) return url.slice(origin.replace(/\/$/, '').length) || '/'
  return url
}

/** Renders a CMS image with its localized alt text and focal point. */
export function CmsImage({ media, sizes = '100vw', className, priority, fill }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const objectPosition =
    media.focalX != null && media.focalY != null ? `${media.focalX}% ${media.focalY}%` : undefined
  if (fill) {
    return (
      <Image
        src={imageSrc(media.url)}
        alt={media.alt ?? ''}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
        style={{ objectFit: 'cover', objectPosition }}
      />
    )
  }
  return (
    <Image
      src={imageSrc(media.url)}
      alt={media.alt ?? ''}
      width={media.width ?? 1200}
      height={media.height ?? 800}
      sizes={sizes}
      priority={priority}
      className={className}
      style={{ objectPosition }}
    />
  )
}

export function ImagePlaceholder({ label }: { label: string }) {
  return (
    <div className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-panel border border-dashed border-line bg-surface">
      <svg className="absolute inset-0 h-full w-full text-line" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
        <path d="M0 0L100 100M100 0L0 100" stroke="currentColor" strokeWidth="0.3" />
      </svg>
      <span className="relative rounded bg-bg px-3 py-1 text-sm text-ink-2">{label}</span>
    </div>
  )
}
