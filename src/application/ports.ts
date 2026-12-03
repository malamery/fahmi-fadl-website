import type { QuoteRequest } from '@/domain/leads'

/**
 * Ports: the only things the use cases know about the outside world.
 * Infrastructure provides implementations (Payload, Resend, …); tests provide fakes.
 */

export type NotificationStatus = 'pending' | 'sent' | 'failed' | 'skipped'

export type RequestMeta = {
  /** Salted hash of the client IP — the raw IP is never stored. */
  ipHash: string
  userAgent?: string
  now: Date
}

export interface LeadRepository {
  createQuote(input: QuoteRequest & { reference: string; ipHash: string; referredBy?: number }): Promise<{ id: string | number }>
  setNotificationStatus(
    collection: 'quote-requests',
    id: string | number,
    status: NotificationStatus,
  ): Promise<void>
}

export interface Notifier {
  /** Resolves to `skipped` if no channel is configured; never throws for delivery failures. */
  notifyNewQuote(input: QuoteRequest & { reference: string; id: string | number }): Promise<NotificationStatus>
}

export interface RateLimiter {
  /** Records a hit and returns false when `key` exceeded `limit` within `windowMs`. */
  allow(key: string, limit: number, windowMs: number): Promise<boolean>
}

export interface Logger {
  error(message: string, meta?: unknown): void
  info(message: string, meta?: unknown): void
}
