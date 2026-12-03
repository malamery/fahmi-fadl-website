import { APIError } from 'payload'
import type {
  Access,
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeDeleteHook,
  Field,
  FieldAccess,
  GlobalAfterChangeHook,
  PayloadRequest,
  TextField,
} from 'payload'

/* ------------------------------------------------------------------ */
/* Bilingual admin labels                                              */
/* ------------------------------------------------------------------ */

/** Admin label in both languages. Payload shows the one matching the admin UI language. */
export const L = (en: string, ar: string) => ({ en, ar })

/* ------------------------------------------------------------------ */
/* Roles & access                                                      */
/* ------------------------------------------------------------------ */

export const ROLES = ['admin', 'editor', 'sales'] as const
export type Role = (typeof ROLES)[number]

/**
 * Staff are documents of the `users` collection. Partners also authenticate
 * (collection `partners`) and must never pass a staff check, so every role
 * test pins the collection first.
 */
export const isStaffUser = (req: PayloadRequest) => (req.user as { collection?: string } | null | undefined)?.collection === 'users'

export const hasRole = (req: PayloadRequest, ...roles: Role[]) => {
  if (!isStaffUser(req)) return false
  const role = (req.user as { role?: Role } | null | undefined)?.role
  return Boolean(role && roles.includes(role))
}

/** The signed-in partner's id, or null. */
export const partnerId = (req: PayloadRequest): number | null => {
  const u = req.user as { collection?: string; id?: number } | null | undefined
  return u?.collection === 'partners' && typeof u.id === 'number' ? u.id : null
}

export const anyone: Access = () => true
export const nobody: Access = () => false
export const isAdmin: Access = ({ req }) => hasRole(req, 'admin')
export const isEditor: Access = ({ req }) => hasRole(req, 'admin', 'editor')
export const isSales: Access = ({ req }) => hasRole(req, 'admin', 'sales')
export const isStaff: Access = ({ req }) => isStaffUser(req)
export const isAdminField: FieldAccess = ({ req }) => hasRole(req, 'admin')

/** Public reads see published documents only; editors see drafts too. */
export const publishedOrEditor: Access = ({ req }) =>
  hasRole(req, 'admin', 'editor') ? true : { _status: { equals: 'published' } }

/* ------------------------------------------------------------------ */
/* Cache revalidation (on-demand ISR)                                  */
/* ------------------------------------------------------------------ */

/**
 * The site is small, so any content change revalidates the whole site layout.
 * This keeps cache logic simple and correct (no stale cross-links).
 * Seeding and scripts pass `context.disableRevalidate` because they run outside Next.js.
 */
export async function revalidateSite(req: PayloadRequest) {
  if (req.context?.disableRevalidate) return
  try {
    const { revalidatePath } = await import('next/cache')
    revalidatePath('/', 'layout')
  } catch (err) {
    req.payload.logger.warn({ err }, 'revalidate skipped (not running inside Next.js)')
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req)
  return doc
}
export const revalidateAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await revalidateSite(req)
  return doc
}
/**
 * Refuses to delete a record that other records still point to. The database
 * enforces the same rule (ON DELETE RESTRICT); this gives staff a readable message.
 */
export const blockDeleteWhenUsed =
  (dependents: { collection: string; field: string; label: { en: string; ar: string } }[]): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    for (const d of dependents) {
      const { totalDocs } = await req.payload.count({
        collection: d.collection as never,
        where: { [d.field]: { equals: id } },
        overrideAccess: true,
        req,
      })
      if (totalDocs > 0) {
        throw new APIError(
          `Cannot delete: ${totalDocs} ${d.label.en} still use it. / لا يمكن الحذف: ${totalDocs} من ${d.label.ar} مرتبطة به.`,
          400,
          undefined,
          true,
        )
      }
    }
  }

export const revalidateGlobal: GlobalAfterChangeHook = async ({ doc, req }) => {
  await revalidateSite(req)
  return doc
}

/* ------------------------------------------------------------------ */
/* Reusable fields                                                     */
/* ------------------------------------------------------------------ */

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const slugField = (overrides: { label?: TextField['label']; admin?: TextField['admin'] } = {}): TextField => ({
  name: 'slug',
  type: 'text',
  label: L('URL slug', 'الرابط المختصر'),
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: L(
      'Latin lowercase letters, numbers and hyphens, e.g. "waterproofing".',
      'أحرف لاتينية صغيرة وأرقام وشرطات، مثل "waterproofing".',
    ),
  },
  validate: (value: unknown) =>
    typeof value === 'string' && SLUG_PATTERN.test(value)
      ? true
      : 'Use lowercase latin letters, numbers and hyphens / استخدم أحرفًا لاتينية صغيرة وأرقامًا وشرطات',
  ...overrides,
})

export const orderField: Field = {
  name: 'order',
  type: 'number',
  label: L('Display order', 'ترتيب العرض'),
  defaultValue: 0,
  admin: { position: 'sidebar', description: L('Lower numbers appear first.', 'الأرقام الأصغر تظهر أولًا.') },
}

const HREF_PATTERN = /^(\/(?!\/)|#|https?:\/\/|mailto:|tel:)/i

/** Site path, #anchor, http(s), mailto or tel. Rejects javascript:, data: and the like. */
export const validateHref = (v: unknown) =>
  !v || (typeof v === 'string' && HREF_PATTERN.test(v)) ? true : 'Invalid link / رابط غير صالح'

/** Must be a full web address (https://…). */
export const validateWebUrl = (v: unknown) =>
  !v || (typeof v === 'string' && /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v)) ? true : 'Use a full web address (https://…) / اكتب رابطًا كاملًا يبدأ بـ https://'

/** A localized label + a path/URL. Paths are locale-neutral (`/products`). */
export const linkGroup = (name: string, label: { en: string; ar: string }, required = false): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', localized: true, required, label: L('Text', 'النص') },
        {
          name: 'href',
          type: 'text',
          required,
          label: L('Link', 'الرابط'),
          admin: { description: L('e.g. /quote or https://…', 'مثل /quote أو https://…') },
          validate: validateHref,
        },
      ],
    },
  ],
})

export const BRAND_ICONS = [
  'interior',
  'exterior',
  'bathrooms',
  'wood',
  'marine',
  'roads',
  'coverage',
  'drying',
  'datasheet',
  'catalog',
  'supply',
  'distribution',
  'quotation',
  'clients',
  'phone',
  'location',
] as const
export type BrandIconName = (typeof BRAND_ICONS)[number]

export const iconField = (name = 'icon', position?: 'sidebar'): Field => ({
  name,
  type: 'select',
  label: L('Icon', 'الأيقونة'),
  options: BRAND_ICONS.map((v) => ({ label: v, value: v })),
  admin: { position, description: L('From the brand icon set.', 'من مجموعة أيقونات الهوية.') },
})

/** Section heading + optional intro, used by most blocks. */
export const headingFields = (required = false): Field[] => [
  { name: 'heading', type: 'text', localized: true, required, label: L('Heading', 'العنوان') },
  { name: 'intro', type: 'textarea', localized: true, label: L('Intro', 'المقدمة') },
]

/** Sidebar groups in the admin navigation. */
export const ADMIN_GROUPS = {
  content: L('Content', 'المحتوى'),
  catalog: L('Products', 'المنتجات'),
  network: L('Network', 'الشبكة'),
  leads: L('Leads', 'الطلبات'),
  loyalty: L('Partner program', 'برنامج الشركاء'),
  settings: L('Settings', 'الإعدادات'),
  texts: L('Interface text', 'نصوص الواجهة'),
  system: L('System', 'النظام'),
}

/** Shown wherever editors write text that may mention live counts. */
export const TOKENS_HINT = L(
  'Live numbers: write {branches}, {agents}, {locations}, {families}, {founded} or {years} and the site fills in the current value from the database.',
  'أرقام تتحدث تلقائيًا: اكتب {branches} أو {agents} أو {locations} أو {families} أو {founded} أو {years} وسيعرض الموقع القيمة الحالية من قاعدة البيانات.',
)
