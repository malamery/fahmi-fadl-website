import 'server-only'

import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

/** One Payload instance per request (React `cache`), Payload itself memoises across requests. */
export const getPayloadClient = cache(() => getPayload({ config }))
