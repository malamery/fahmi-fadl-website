import { APIError, type Access, type CollectionConfig, type Where } from 'payload'

import { makeReference } from '@/domain/leads'
import { makeMemberCode, phoneKey, pointsForPurchase, tierFor } from '@/domain/loyalty'

import { loadRules, recomputePartner } from '../loyalty/rules'
import { ADMIN_GROUPS, L, blockDeleteWhenUsed, hasRole, isAdmin, isEditor, isStaffUser, partnerId } from '../shared'

/* ------------------------------------------------------------------ */
/* Access                                                              */
/* ------------------------------------------------------------------ */

/** Staff who run the program day to day: admins and sales. */
const isLoyaltyStaff: Access = ({ req }) => hasRole(req, 'admin', 'sales')

/** Staff see everything; a signed-in partner sees only their own records. */
const staffOrOwn =
  (field: string): Access =>
  ({ req }) => {
    if (isStaffUser(req)) return true
    const id = partnerId(req)
    return id ? ({ [field]: { equals: id } } as Where) : false
  }

const readOnly = { readOnly: true }

/* ------------------------------------------------------------------ */
/* Partners (loyalty members, with their own login)                    */
/* ------------------------------------------------------------------ */

export const PARTNER_STATUSES = [
  { value: 'pending', label: L('Awaiting approval', 'بانتظار الاعتماد') },
  { value: 'active', label: L('Active', 'نشط') },
  { value: 'suspended', label: L('Suspended', 'موقوف') },
]

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: L('Partner', 'شريك'), plural: L('Partners', 'الشركاء') },
  admin: {
    group: ADMIN_GROUPS.loyalty,
    useAsTitle: 'displayName',
    defaultColumns: ['displayName', 'partnerType', 'phone', 'city', 'status', 'tierKey', 'balance'],
    listSearchableFields: ['name', 'companyName', 'phone', 'username', 'memberCode', 'registryNumber'],
    description: L(
      'Partners in the loyalty program. New sign-ups wait for approval. Points come only from the points ledger.',
      'الشركاء المسجلون في البرنامج (معلّمون ومقاولون ومكاتب هندسية). التسجيلات الجديدة تنتظر الاعتماد، والنقاط تأتي من سجل النقاط فقط.',
    ),
  },
  defaultSort: '-createdAt',
  auth: {
    loginWithUsername: { allowEmailLogin: false, requireEmail: false },
    tokenExpiration: 60 * 60 * 24 * 14,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    admin: () => false,
    read: staffOrOwn('id'),
    create: isLoyaltyStaff,
    update: isLoyaltyStaff,
    delete: isAdmin,
    unlock: isLoyaltyStaff,
  },
  hooks: {
    beforeDelete: [
      blockDeleteWhenUsed([
        { collection: 'points-transactions', field: 'partner', label: L('points entries', 'قيود نقاط') },
        { collection: 'redemptions', field: 'partner', label: L('reward requests', 'طلبات مكافآت') },
        { collection: 'partner-files', field: 'partner', label: L('files', 'ملفات') },
      ]),
    ],
    // The sign-in name is always the mobile number, so staff never type it.
    // Set before validation, because the username field is required.
    beforeValidate: [
      ({ data }) => {
        if (data && typeof data.phone === 'string' && data.phone.trim()) data.username = phoneKey(data.phone)
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (data.phone !== undefined) {
          data.username = phoneKey(data.phone)
          if (!data.username) throw new APIError('Mobile number is required / رقم الجوال مطلوب', 400, undefined, true)
        }
        if (operation === 'create' && !data.memberCode) {
          for (let i = 0; i < 8; i++) {
            const code = makeMemberCode()
            const clash = await req.payload.count({ collection: 'partners', where: { memberCode: { equals: code } }, req, overrideAccess: true })
            if (!clash.totalDocs) {
              data.memberCode = code
              break
            }
          }
        }
        const person = data.name ?? originalDoc?.name ?? ''
        const company = data.companyName ?? originalDoc?.companyName
        const name = company ? `${company} (${person})` : person
        const code = data.memberCode ?? originalDoc?.memberCode ?? ''
        data.displayName = code ? `${name} — ${code}` : name
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        if (req.context?.skipPartnerHooks) return doc
        // Sign-up bonus, once, when an account is first activated.
        const activated = doc.status === 'active' && (operation === 'create' || previousDoc?.status !== 'active')
        if (activated) {
          const rules = await loadRules(req.payload, req)
          const bonus = rules.types[doc.partnerType ?? 'painter']?.signupBonus ?? rules.signupBonus
          if (bonus > 0) {
            const given = await req.payload.count({
              collection: 'points-transactions',
              where: { and: [{ partner: { equals: doc.id } }, { kind: { equals: 'signup' } }] },
              req,
              overrideAccess: true,
            })
            if (!given.totalDocs) {
              await req.payload.create({
                collection: 'points-transactions',
                data: { partner: doc.id, kind: 'signup', status: 'approved', points: bonus, source: 'system' },
                req,
                overrideAccess: true,
                context: { disableRevalidate: true },
              })
            }
          }
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'displayName', type: 'text', label: L('Partner', 'الشريك'), admin: { hidden: true } },
    {
      name: 'partnerType',
      type: 'select',
      required: true,
      defaultValue: 'painter',
      index: true,
      label: L('Partner type', 'نوع الشريك'),
      options: [
        { value: 'painter', label: L('Painter / technician', 'معلّم / فني') },
        { value: 'contractor', label: L('Contractor', 'مقاول') },
        { value: 'engineering_office', label: L('Engineering office', 'مكتب هندسي') },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'collapsible',
      label: L('Company details', 'بيانات المنشأة'),
      admin: { condition: (_, s) => s?.partnerType === 'contractor' || s?.partnerType === 'engineering_office' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'companyName', type: 'text', label: L('Company / office name', 'اسم المنشأة / المكتب') },
            { name: 'registryNumber', type: 'text', index: true, label: L('Commercial registry / licence no.', 'رقم السجل التجاري / الترخيص') },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'position', type: 'text', label: L('Contact person role', 'صفة مسؤول التواصل') },
            { name: 'teamSize', type: 'number', min: 1, label: L('Team size', 'عدد العاملين') },
            { name: 'companyWebsite', type: 'text', label: L('Website', 'الموقع الإلكتروني') },
          ],
        },
        { name: 'serviceAreas', type: 'text', hasMany: true, label: L('Cities served', 'المدن التي يعمل بها') },
        { name: 'about', type: 'textarea', label: L('About the business', 'نبذة عن المنشأة') },
      ],
    },
    {
      name: 'verified',
      type: 'checkbox',
      defaultValue: false,
      label: L('Details verified', 'تم التحقق من البيانات'),
      admin: { position: 'sidebar', description: L('Tick after checking the registry or licence.', 'حدده بعد مراجعة السجل أو الترخيص.') },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: L('Contact person', 'اسم الشخص') },
        {
          name: 'phone',
          type: 'text',
          required: true,
          index: true,
          label: L('Mobile (login)', 'الجوال (للدخول)'),
          admin: {
            description: L('The partner signs in with this number.', 'يسجّل الشريك دخوله بهذا الرقم.'),
            components: { afterInput: ['/cms/admin/PhoneToUsername#PhoneToUsername'] },
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', required: true, label: L('City', 'المدينة') },
        {
          name: 'branch',
          type: 'relationship',
          relationTo: 'locations',
          label: L('Usual branch', 'الفرع المعتاد'),
          filterOptions: { type: { in: ['hq', 'branch', 'agent'] } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'specialties', type: 'text', hasMany: true, label: L('Specialties / work types', 'التخصصات / أنواع الأعمال') },
        { name: 'experienceYears', type: 'number', min: 0, max: 60, label: L('Years of experience', 'سنوات الخبرة') },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      options: PARTNER_STATUSES,
      label: L('Account status', 'حالة الحساب'),
      admin: { position: 'sidebar' },
    },
    {
      name: 'memberCode',
      type: 'text',
      unique: true,
      index: true,
      label: L('Member code', 'رقم العضوية'),
      admin: { position: 'sidebar', ...readOnly, description: L('Read out at the counter to record purchases.', 'يُذكر عند الكاشير لتسجيل المشتريات.') },
    },
    { name: 'tierKey', type: 'text', label: L('Tier', 'الفئة'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'balance', type: 'number', required: true, defaultValue: 0, label: L('Points balance', 'رصيد النقاط'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'lifetimePoints', type: 'number', required: true, defaultValue: 0, label: L('Lifetime points', 'إجمالي النقاط المكتسبة'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'pendingPoints', type: 'number', required: true, defaultValue: 0, label: L('Points under review', 'نقاط قيد المراجعة'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'heldPoints', type: 'number', required: true, defaultValue: 0, label: L('Held for reward requests', 'محجوزة لطلبات المكافآت'), admin: { position: 'sidebar', ...readOnly } },
    {
      name: 'referredBy',
      type: 'relationship',
      relationTo: 'partners',
      label: L('Referred by', 'بدعوة من'),
      admin: { position: 'sidebar', ...readOnly },
    },
    { name: 'consentAt', type: 'date', label: L('Consent given', 'تاريخ الموافقة'), admin: { ...readOnly } },
    { name: 'locale', type: 'select', defaultValue: 'ar', options: ['ar', 'en'], label: L('Language', 'اللغة'), admin: { position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', label: L('Internal notes', 'ملاحظات داخلية'), access: { read: ({ req }) => isStaffUser(req) } },
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Points ledger', 'سجل النقاط'),
          fields: [{ name: 'transactions', type: 'join', collection: 'points-transactions', on: 'partner', label: false, defaultLimit: 20 }],
        },
        {
          label: L('Reward requests', 'طلبات المكافآت'),
          fields: [{ name: 'redemptions', type: 'join', collection: 'redemptions', on: 'partner', label: false, defaultLimit: 20 }],
        },
        {
          label: L('Orders & referrals', 'الطلبات والإحالات'),
          fields: [{ name: 'quotes', type: 'join', collection: 'quote-requests', on: 'partner', label: false, defaultLimit: 20 }],
        },
        {
          label: L('Files', 'الملفات'),
          fields: [{ name: 'files', type: 'join', collection: 'partner-files', on: 'partner', label: false, defaultLimit: 20 }],
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Points ledger                                                       */
/* ------------------------------------------------------------------ */

export const TX_KINDS = [
  { value: 'purchase', label: L('Purchase', 'مشتريات') },
  { value: 'signup', label: L('Welcome bonus', 'مكافأة الترحيب') },
  { value: 'referral', label: L('Partner invite bonus', 'مكافأة دعوة شريك') },
  { value: 'customer_referral', label: L('Customer referral', 'إحالة عميل') },
  { value: 'bonus', label: L('Bonus', 'مكافأة') },
  { value: 'adjustment', label: L('Adjustment', 'تعديل') },
  { value: 'redemption', label: L('Reward redeemed', 'استبدال مكافأة') },
  { value: 'reversal', label: L('Reversal', 'عكس قيد') },
]

/** Fields frozen once an entry is approved or rejected. */
const LOCKED_TX_FIELDS = ['partner', 'kind', 'points', 'amount', 'litres', 'invoiceNumber', 'invoiceDate', 'location', 'status'] as const

export const PointsTransactions: CollectionConfig = {
  slug: 'points-transactions',
  labels: { singular: L('Points entry', 'قيد نقاط'), plural: L('Points ledger', 'سجل النقاط') },
  admin: {
    group: ADMIN_GROUPS.loyalty,
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'partner', 'kind', 'points', 'status', 'invoiceNumber', 'createdAt'],
    listSearchableFields: ['reference', 'invoiceNumber'],
    description: L(
      'Record a purchase: choose the partner (search by name or member code), enter the invoice and amount, and leave points empty to calculate them from the program rules. Approved entries are final; to correct one, add a reversal.',
      'لتسجيل مشتريات: اختر الشريك (ابحث بالاسم أو رقم العضوية)، وأدخل الفاتورة والمبلغ، واترك النقاط فارغة لتُحسب تلقائيًا من قواعد البرنامج. القيود المعتمدة نهائية؛ لتصحيح قيد أضف قيدًا عكسيًا.',
    ),
  },
  defaultSort: '-createdAt',
  indexes: [{ fields: ['partner', 'createdAt'] }],
  access: {
    read: staffOrOwn('partner'),
    create: isLoyaltyStaff,
    update: isLoyaltyStaff,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        const prev = originalDoc as Record<string, unknown> | undefined
        // Final entries: keep the money fields exactly as they were.
        if (operation === 'update' && prev && prev.status !== 'pending') {
          if (data.status && data.status !== prev.status) {
            throw new APIError(
              'This entry is final. Add a reversal entry instead. / هذا القيد نهائي؛ أضف قيدًا عكسيًا بدلًا من تعديله.',
              400,
              undefined,
              true,
            )
          }
          for (const f of LOCKED_TX_FIELDS) data[f] = prev[f]
          return data
        }

        if (operation === 'create') {
          data.reference = makeReference('P', new Date())
          data.source = data.source ?? (isStaffUser(req) ? 'staff' : 'system')
          data.status = data.status ?? 'approved'
        }

        const kind = data.kind ?? prev?.kind
        const partner = Number(typeof data.partner === 'object' ? data.partner?.id : (data.partner ?? prev?.partner))

        if (kind === 'purchase') {
          const invoice = String(data.invoiceNumber ?? '').trim()
          const location = data.location ?? prev?.location
          if (invoice) {
            const dup = await req.payload.find({
              collection: 'points-transactions',
              where: {
                and: [
                  { kind: { equals: 'purchase' } },
                  { invoiceNumber: { equals: invoice } },
                  { status: { not_equals: 'rejected' } },
                  ...(location ? [{ location: { equals: typeof location === 'object' ? location.id : location } }] : []),
                  ...(prev?.id ? [{ id: { not_equals: prev.id } }] : []),
                ],
              },
              limit: 1,
              depth: 0,
              req,
              overrideAccess: true,
            })
            if (dup.docs.length) {
              throw new APIError('This invoice is already recorded. / هذه الفاتورة مسجلة من قبل.', 400, { code: 'duplicate_invoice' }, true)
            }
          }
          if (!data.points && partner) {
            const [rules, p] = await Promise.all([
              loadRules(req.payload, req),
              req.payload.findByID({ collection: 'partners', id: partner, depth: 0, req, overrideAccess: true }),
            ])
            const tier = tierFor((p as { lifetimePoints?: number }).lifetimePoints ?? 0, rules.tiers)
            const typeMultiplier = rules.types[(p as { partnerType?: string }).partnerType ?? 'painter']?.multiplier ?? 1
            data.points = pointsForPurchase({ amount: data.amount, litres: data.litres }, rules, (tier?.multiplier ?? 1) * typeMultiplier)
          }
        }

        if (kind === 'redemption' && typeof data.points === 'number') data.points = -Math.abs(data.points)
        if (typeof data.points === 'number') data.points = Math.trunc(data.points)

        if (operation === 'update' && prev?.status === 'pending' && data.status && data.status !== 'pending') {
          data.reviewedAt = new Date().toISOString()
          if (isStaffUser(req)) data.reviewedBy = req.user?.id
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req }) => {
        const partner = Number(typeof doc.partner === 'object' ? doc.partner?.id : doc.partner)
        if (!partner) return doc
        await recomputePartner(req.payload, partner, req)

        // Referral bonus: the inviter earns once, when the invited partner's first purchase is approved.
        const nowApproved = doc.kind === 'purchase' && doc.status === 'approved' && previousDoc?.status !== 'approved'
        if (nowApproved) {
          const p = await req.payload.findByID({ collection: 'partners', id: partner, depth: 0, req, overrideAccess: true })
          const ref = (p as { referredBy?: number | { id: number } | null }).referredBy
          const inviter = Number(ref && typeof ref === 'object' ? ref.id : ref)
          if (inviter) {
            const rules = await loadRules(req.payload, req)
            const exists = await req.payload.count({
              collection: 'points-transactions',
              where: { and: [{ kind: { equals: 'referral' } }, { referredPartner: { equals: partner } }] },
              req,
              overrideAccess: true,
            })
            if (rules.referralBonus > 0 && !exists.totalDocs) {
              await req.payload.create({
                collection: 'points-transactions',
                data: { partner: inviter, kind: 'referral', status: 'approved', points: rules.referralBonus, source: 'system', referredPartner: partner },
                req,
                overrideAccess: true,
              })
            }
          }
        }
        return doc
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        const partner = Number(typeof doc.partner === 'object' ? doc.partner?.id : doc.partner)
        if (partner) await recomputePartner(req.payload, partner, req)
        return doc
      },
    ],
  },
  fields: [
    { name: 'reference', type: 'text', unique: true, index: true, label: L('Reference', 'المرجع'), admin: { position: 'sidebar', ...readOnly } },
    {
      type: 'row',
      fields: [
        { name: 'partner', type: 'relationship', relationTo: 'partners', required: true, index: true, label: L('Partner', 'الشريك') },
        { name: 'kind', type: 'select', required: true, index: true, defaultValue: 'purchase', options: TX_KINDS, label: L('Type', 'النوع') },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'approved',
      index: true,
      label: L('Status', 'الحالة'),
      options: [
        { value: 'pending', label: L('Under review', 'قيد المراجعة') },
        { value: 'approved', label: L('Approved', 'معتمد') },
        { value: 'rejected', label: L('Rejected', 'مرفوض') },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'points',
      type: 'number',
      label: L('Points', 'النقاط'),
      admin: {
        description: L(
          'Purchases: leave empty to calculate. Use a negative number to deduct.',
          'للمشتريات: اتركه فارغًا ليُحسب تلقائيًا. استخدم رقمًا سالبًا للخصم.',
        ),
      },
    },
    {
      type: 'collapsible',
      label: L('Invoice', 'الفاتورة'),
      admin: { condition: (_, s) => s?.kind === 'purchase' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'invoiceNumber', type: 'text', index: true, label: L('Invoice no.', 'رقم الفاتورة') },
            { name: 'invoiceDate', type: 'date', label: L('Invoice date', 'تاريخ الفاتورة'), admin: { date: { pickerAppearance: 'dayOnly' } } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'amount', type: 'number', min: 0, label: L('Invoice amount', 'مبلغ الفاتورة') },
            { name: 'litres', type: 'number', min: 0, label: L('Litres', 'اللترات') },
            { name: 'location', type: 'relationship', relationTo: 'locations', label: L('Branch / agent', 'الفرع / الوكيل') },
          ],
        },
        { name: 'receipt', type: 'upload', relationTo: 'partner-files', label: L('Receipt photo', 'صورة الفاتورة') },
      ],
    },
    { name: 'note', type: 'text', label: L('Note shown to the partner', 'ملاحظة يراها الشريك') },
    { name: 'internalNote', type: 'textarea', label: L('Internal note', 'ملاحظة داخلية'), access: { read: ({ req }) => isStaffUser(req) } },
    {
      name: 'source',
      type: 'select',
      label: L('Recorded by', 'مصدر القيد'),
      options: [
        { value: 'staff', label: L('Staff', 'الموظف') },
        { value: 'partner', label: L('Partner claim', 'طلب من الشريك') },
        { value: 'system', label: L('Automatic', 'تلقائي') },
      ],
      admin: { position: 'sidebar', ...readOnly },
    },
    { name: 'referredPartner', type: 'relationship', relationTo: 'partners', label: L('Invited partner', 'الشريك المدعو'), admin: { position: 'sidebar', ...readOnly, condition: (_, s) => s?.kind === 'referral' } },
    { name: 'quote', type: 'relationship', relationTo: 'quote-requests', label: L('From request', 'من الطلب'), admin: { position: 'sidebar', ...readOnly, condition: (_, s) => Boolean(s?.quote) } },
    { name: 'redemption', type: 'relationship', relationTo: 'redemptions', label: L('Reward request', 'طلب المكافأة'), admin: { position: 'sidebar', ...readOnly, condition: (_, s) => Boolean(s?.redemption) } },
    { name: 'reviewedBy', type: 'relationship', relationTo: 'users', label: L('Reviewed by', 'راجعه'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'reviewedAt', type: 'date', label: L('Reviewed at', 'تاريخ المراجعة'), admin: { position: 'sidebar', ...readOnly } },
  ],
}

/* ------------------------------------------------------------------ */
/* Receipt photos (private files)                                      */
/* ------------------------------------------------------------------ */

export const PartnerFiles: CollectionConfig = {
  slug: 'partner-files',
  labels: { singular: L('Partner file', 'ملف شريك'), plural: L('Partner files', 'ملفات الشركاء') },
  admin: { group: ADMIN_GROUPS.loyalty, hidden: ({ user }) => (user as { role?: string } | null)?.role === 'editor', defaultColumns: ['filename', 'partner', 'createdAt'] },
  access: { read: staffOrOwn('partner'), create: isLoyaltyStaff, update: isLoyaltyStaff, delete: isAdmin },
  upload: {
    // Private: files are only served through Payload with the access rule above.
    staticDir: 'private/partner-files',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
    imageSizes: [{ name: 'thumbnail', width: 400, formatOptions: { format: 'webp', options: { quality: 75 } } }],
    adminThumbnail: 'thumbnail',
    formatOptions: { format: 'webp', options: { quality: 80 } },
    resizeOptions: { width: 2000, withoutEnlargement: true },
  },
  fields: [
    { name: 'partner', type: 'relationship', relationTo: 'partners', required: true, index: true, label: L('Partner', 'الشريك'), admin: readOnly },
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'receipt',
      label: L('Type', 'النوع'),
      options: [
        { value: 'receipt', label: L('Invoice photo', 'صورة فاتورة') },
        { value: 'registry', label: L('Registry / licence', 'سجل / ترخيص') },
        { value: 'other', label: L('Other', 'أخرى') },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Rewards catalog                                                     */
/* ------------------------------------------------------------------ */

export const Rewards: CollectionConfig = {
  slug: 'rewards',
  labels: { singular: L('Reward', 'مكافأة'), plural: L('Rewards catalog', 'كتالوج المكافآت') },
  admin: { group: ADMIN_GROUPS.loyalty, useAsTitle: 'name', defaultColumns: ['name', 'pointsCost', 'minTier', 'stock', 'active'] },
  defaultSort: 'order',
  hooks: { beforeDelete: [blockDeleteWhenUsed([{ collection: 'redemptions', field: 'reward', label: L('reward requests', 'طلبات مكافآت') }])] },
  access: {
    read: ({ req }) => (hasRole(req, 'admin', 'editor', 'sales') ? true : { active: { equals: true } }),
    create: isEditor,
    update: ({ req }) => hasRole(req, 'admin', 'editor', 'sales'),
    delete: isEditor,
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: L('Name', 'الاسم') },
    { name: 'description', type: 'textarea', localized: true, label: L('Description', 'الوصف') },
    { name: 'image', type: 'upload', relationTo: 'media', label: L('Image', 'الصورة') },
    {
      type: 'row',
      fields: [
        { name: 'pointsCost', type: 'number', required: true, min: 1, label: L('Points needed', 'النقاط المطلوبة') },
        {
          name: 'minTier',
          type: 'text',
          label: L('Minimum tier key', 'أدنى فئة (المفتاح)'),
          admin: { description: L('Optional. A tier key from the program settings, e.g. "gold".', 'اختياري. مفتاح فئة من إعدادات البرنامج، مثل "gold".') },
        },
        {
          name: 'stock',
          type: 'number',
          min: 0,
          label: L('Stock', 'الكمية المتاحة'),
          admin: { description: L('Empty = unlimited.', 'فارغ = غير محدود.') },
        },
      ],
    },
    { name: 'active', type: 'checkbox', defaultValue: true, label: L('Available', 'متاحة'), admin: { position: 'sidebar' } },
    { name: 'order', type: 'number', defaultValue: 0, label: L('Display order', 'ترتيب العرض'), admin: { position: 'sidebar' } },
  ],
}

/* ------------------------------------------------------------------ */
/* Reward requests                                                     */
/* ------------------------------------------------------------------ */

export const REDEMPTION_STATUSES = [
  { value: 'requested', label: L('Requested', 'تم الطلب') },
  { value: 'approved', label: L('Approved', 'معتمد') },
  { value: 'ready', label: L('Ready for pickup', 'جاهز للاستلام') },
  { value: 'fulfilled', label: L('Handed over', 'تم التسليم') },
  { value: 'rejected', label: L('Rejected', 'مرفوض') },
  { value: 'cancelled', label: L('Cancelled', 'ملغى') },
]

const NEXT_STATUS: Record<string, string[]> = {
  requested: ['approved', 'rejected', 'cancelled'],
  approved: ['ready', 'fulfilled', 'cancelled'],
  ready: ['fulfilled', 'cancelled'],
  fulfilled: [],
  rejected: [],
  cancelled: [],
}

/** Points have left the balance once a request is approved, until it is cancelled. */
const DEBITED = new Set(['approved', 'ready', 'fulfilled'])

export const Redemptions: CollectionConfig = {
  slug: 'redemptions',
  labels: { singular: L('Reward request', 'طلب مكافأة'), plural: L('Reward requests', 'طلبات المكافآت') },
  admin: {
    group: ADMIN_GROUPS.loyalty,
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'partner', 'reward', 'pointsCost', 'status', 'pickupLocation', 'createdAt'],
    listSearchableFields: ['reference'],
    description: L(
      'Approving deducts the points; cancelling an approved request returns them. Handed-over, rejected and cancelled requests are final.',
      'الاعتماد يخصم النقاط، وإلغاء طلب معتمد يعيدها. الطلبات المسلّمة والمرفوضة والملغاة نهائية.',
    ),
  },
  defaultSort: '-createdAt',
  indexes: [{ fields: ['partner', 'createdAt'] }],
  access: { read: staffOrOwn('partner'), create: isLoyaltyStaff, update: isLoyaltyStaff, delete: isAdmin },
  hooks: {
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        if (operation === 'create') {
          data.reference = makeReference('R', new Date())
          data.status = 'requested'
          if (!data.pointsCost && data.reward) {
            const reward = await req.payload.findByID({ collection: 'rewards', id: data.reward, depth: 0, req, overrideAccess: true })
            data.pointsCost = (reward as { pointsCost: number }).pointsCost
          }
          return data
        }
        const prev = originalDoc as { status: string; pointsCost: number; partner: number | { id: number }; reward: number | { id: number } }
        // The cost and owner never change after the request is made.
        data.pointsCost = prev.pointsCost
        data.partner = prev.partner
        data.reward = prev.reward
        if (data.status && data.status !== prev.status) {
          if (!NEXT_STATUS[prev.status]?.includes(data.status)) {
            throw new APIError(`Cannot move a request from "${prev.status}" to "${data.status}". / لا يمكن تغيير حالة الطلب بهذا الشكل.`, 400, undefined, true)
          }
          if (data.status === 'approved') {
            const partner = typeof prev.partner === 'object' ? prev.partner.id : prev.partner
            const totals = await recomputePartner(req.payload, partner, req)
            // This request is itself one of the holds, so add it back before comparing.
            const available = totals.balance - totals.held + prev.pointsCost
            if (available < prev.pointsCost) {
              throw new APIError('The partner does not have enough points. / رصيد الشريك لا يكفي.', 400, { code: 'insufficient_points' }, true)
            }
            const rewardId = typeof prev.reward === 'object' ? prev.reward.id : prev.reward
            const reward = (await req.payload.findByID({ collection: 'rewards', id: rewardId, depth: 0, req, overrideAccess: true })) as { stock?: number | null }
            if (reward.stock !== null && reward.stock !== undefined && reward.stock <= 0) {
              throw new APIError('This reward is out of stock. / المكافأة نفدت.', 400, { code: 'out_of_stock' }, true)
            }
          }
          data.decidedAt = new Date().toISOString()
          if (isStaffUser(req)) data.decidedBy = req.user?.id
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        const partner = typeof doc.partner === 'object' ? doc.partner.id : doc.partner
        const rewardId = typeof doc.reward === 'object' ? doc.reward.id : doc.reward
        const was = operation === 'create' ? null : previousDoc?.status
        const debit = DEBITED.has(doc.status) && !DEBITED.has(was ?? '')
        const refund = doc.status === 'cancelled' && DEBITED.has(was ?? '')

        if (debit || refund) {
          await req.payload.create({
            collection: 'points-transactions',
            data: {
              partner,
              kind: debit ? 'redemption' : 'reversal',
              status: 'approved',
              points: debit ? -doc.pointsCost : doc.pointsCost,
              source: 'system',
              redemption: doc.id,
              note: doc.reference,
            },
            req,
            overrideAccess: true,
          })
          const reward = (await req.payload.findByID({ collection: 'rewards', id: rewardId, depth: 0, req, overrideAccess: true })) as { stock?: number | null }
          if (typeof reward.stock === 'number') {
            await req.payload.update({
              collection: 'rewards',
              id: rewardId,
              data: { stock: Math.max(0, reward.stock + (debit ? -1 : 1)) },
              req,
              overrideAccess: true,
              context: { disableRevalidate: true },
            })
          }
        } else {
          // Holds changed (new request, or a request rejected/cancelled before approval).
          await recomputePartner(req.payload, partner, req)
        }
        return doc
      },
    ],
  },
  fields: [
    { name: 'reference', type: 'text', unique: true, index: true, label: L('Reference', 'المرجع'), admin: { position: 'sidebar', ...readOnly } },
    {
      type: 'row',
      fields: [
        { name: 'partner', type: 'relationship', relationTo: 'partners', required: true, index: true, label: L('Partner', 'الشريك') },
        { name: 'reward', type: 'relationship', relationTo: 'rewards', required: true, label: L('Reward', 'المكافأة') },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'pointsCost', type: 'number', label: L('Points', 'النقاط'), admin: readOnly },
        { name: 'pickupLocation', type: 'relationship', relationTo: 'locations', label: L('Pickup at', 'الاستلام من') },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      index: true,
      options: REDEMPTION_STATUSES,
      label: L('Status', 'الحالة'),
      admin: { position: 'sidebar' },
    },
    { name: 'note', type: 'textarea', label: L('Partner note', 'ملاحظة الشريك'), admin: readOnly },
    { name: 'staffNote', type: 'text', label: L('Message to the partner', 'رسالة للشريك') },
    { name: 'internalNotes', type: 'textarea', label: L('Internal notes', 'ملاحظات داخلية'), access: { read: ({ req }) => isStaffUser(req) } },
    { name: 'decidedBy', type: 'relationship', relationTo: 'users', label: L('Handled by', 'تولّاه'), admin: { position: 'sidebar', ...readOnly } },
    { name: 'decidedAt', type: 'date', label: L('Handled at', 'تاريخ المعالجة'), admin: { position: 'sidebar', ...readOnly } },
  ],
}

export const loyaltyCollections = [Partners, PointsTransactions, PartnerFiles, Rewards, Redemptions]
