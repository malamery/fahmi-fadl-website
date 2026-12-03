import type { CollectionAfterChangeHook, CollectionConfig, Field } from 'payload'

import { customerReferralPoints } from '@/domain/loyalty'

import { loadRules } from '../loyalty/rules'

import { ADMIN_GROUPS, L, isAdmin, isSales, nobody } from '../shared'

/**
 * Leads are written ONLY through the server-side use cases (Payload Local API).
 * The public REST/GraphQL API cannot create, and only admin/sales can read them.
 */
const leadAccess = { create: nobody, read: isSales, update: isSales, delete: isAdmin }

const statusField = (options: { value: string; label: { en: string; ar: string } }[]): Field => ({
  name: 'status',
  type: 'select',
  required: true,
  defaultValue: 'new',
  index: true,
  label: L('Status', 'الحالة'),
  options,
  admin: { position: 'sidebar' },
})

const notificationField: Field = {
  name: 'notification',
  type: 'select',
  defaultValue: 'pending',
  label: L('Email alert', 'تنبيه البريد'),
  options: [
    { label: L('Pending', 'قيد الإرسال'), value: 'pending' },
    { label: L('Sent', 'أُرسل'), value: 'sent' },
    { label: L('Failed', 'فشل'), value: 'failed' },
    { label: L('Not configured', 'غير مُعد'), value: 'skipped' },
  ],
  admin: { position: 'sidebar', readOnly: true },
}

const systemFields: Field[] = [
  { name: 'reference', type: 'text', required: true, unique: true, index: true, label: L('Reference', 'رقم الطلب'), admin: { readOnly: true } },
  { name: 'locale', type: 'text', label: L('Site language', 'لغة الموقع'), admin: { readOnly: true, position: 'sidebar' } },
  // Salted hash, used for rate limiting and abuse review. Never the raw IP.
  { name: 'ipHash', type: 'text', admin: { hidden: true }, access: { read: () => false, update: () => false } },
]

export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: L('Quote request', 'طلب عرض سعر'), plural: L('Quote requests', 'طلبات عروض الأسعار') },
  admin: {
    group: ADMIN_GROUPS.leads,
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'name', 'city', 'partner', 'partnerRole', 'status', 'createdAt'],
    listSearchableFields: ['reference', 'name', 'phone', 'city'],
  },
  defaultSort: '-createdAt',
  access: leadAccess,
  indexes: [{ fields: ['status', 'createdAt'] }],
  hooks: { afterChange: [rewardPartnerOnWon] },
  fields: [
    ...systemFields,
    {
      type: 'collapsible',
      label: L('Partner', 'الشريك'),
      admin: { condition: (_, s) => Boolean(s?.partner) },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'partner', type: 'relationship', relationTo: 'partners', index: true, label: L('Partner', 'الشريك'), admin: { readOnly: true } },
            {
              name: 'partnerRole',
              type: 'select',
              label: L('How', 'الصفة'),
              options: [
                { value: 'own', label: L('Ordered for own project', 'طلب لمشروعه') },
                { value: 'referral', label: L('Referred this customer', 'أحال هذا العميل') },
              ],
              admin: { readOnly: true },
            },
            { name: 'projectName', type: 'text', label: L('Project', 'المشروع'), admin: { readOnly: true } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'saleAmount', type: 'number', min: 0, label: L('Sale amount', 'قيمة البيع'), admin: { description: L('Enter before marking as Won to reward the partner.', 'أدخلها قبل تغيير الحالة إلى «تم البيع» لمكافأة الشريك.') } },
            { name: 'saleLitres', type: 'number', min: 0, label: L('Litres sold', 'اللترات المباعة') },
            { name: 'saleInvoice', type: 'text', label: L('Invoice no.', 'رقم الفاتورة') },
          ],
        },
        { name: 'rewardEntry', type: 'relationship', relationTo: 'points-transactions', label: L('Points entry', 'قيد النقاط'), admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, label: L('Name', 'الاسم'), admin: { readOnly: true } },
        { name: 'phone', type: 'text', required: true, index: true, label: L('Mobile', 'الجوال'), admin: { readOnly: true } },
        { name: 'email', type: 'email', label: L('Email', 'البريد'), admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', required: true, label: L('City', 'المدينة'), admin: { readOnly: true } },
        { name: 'projectType', type: 'text', label: L('Project type', 'نوع المشروع'), admin: { readOnly: true } },
        {
          name: 'preferredChannel',
          type: 'select',
          label: L('Preferred contact', 'التواصل المفضل'),
          options: [
            { label: L('WhatsApp', 'واتساب'), value: 'whatsapp' },
            { label: L('Call', 'اتصال'), value: 'call' },
            { label: L('Email', 'بريد'), value: 'email' },
          ],
          admin: { readOnly: true },
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: L('Requested families', 'العائلات المطلوبة'),
      admin: { readOnly: true },
      fields: [
        { type: 'row', fields: [
          { name: 'family', type: 'relationship', relationTo: 'product-families', label: L('Family', 'العائلة') },
          { name: 'label', type: 'text', label: L('As shown to visitor', 'كما ظهر للزائر') },
        ] },
      ],
    },
    { name: 'details', type: 'textarea', label: L('Items and quantities', 'الأصناف والكميات'), admin: { readOnly: true } },
    { name: 'notes', type: 'textarea', label: L('Visitor notes', 'ملاحظات الزائر'), admin: { readOnly: true } },
    { name: 'location', type: 'relationship', relationTo: 'locations', label: L('Handling branch', 'الفرع المسؤول') },
    { name: 'sourcePath', type: 'text', label: L('Sent from page', 'أُرسل من صفحة'), admin: { readOnly: true } },
    {
      name: 'customerType',
      type: 'select',
      label: L('Customer type', 'نوع العميل'),
      options: [
        { label: L('Contractor', 'مقاول'), value: 'contractor' },
        { label: L('Engineering office', 'مكتب هندسي'), value: 'engineering_office' },
        { label: L('Individual', 'فرد'), value: 'individual' },
        { label: L('Painter', 'دهّان / معلّم'), value: 'painter' },
      ],
      admin: { readOnly: true },
    },
    {
      type: 'collapsible',
      label: L('Campaign tracking', 'تتبع الحملات'),
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'utmSource', type: 'text', index: true, label: L('Source', 'المصدر'), admin: { readOnly: true } },
            { name: 'utmMedium', type: 'text', label: L('Medium', 'الوسيلة'), admin: { readOnly: true } },
            { name: 'utmCampaign', type: 'text', label: L('Campaign', 'الحملة'), admin: { readOnly: true } },
          ],
        },
      ],
    },
    statusField([
      { value: 'new', label: L('New', 'جديد') },
      { value: 'contacted', label: L('Contacted', 'تم التواصل') },
      { value: 'quoted', label: L('Quote sent', 'أُرسل العرض') },
      { value: 'won', label: L('Won', 'تم البيع') },
      { value: 'lost', label: L('Lost', 'لم يتم') },
      { value: 'spam', label: L('Spam', 'مزعج') },
    ]),
    notificationField,
    { name: 'assignedTo', type: 'relationship', relationTo: 'users', label: L('Assigned to', 'المسؤول'), admin: { position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', label: L('Internal notes', 'ملاحظات داخلية') },
  ],
}

/**
 * When a partner's request is marked Won, credit the partner once:
 * own orders earn purchase points; referred customers earn the referral reward.
 */
async function rewardPartnerOnWon({ doc, previousDoc, req }: Parameters<CollectionAfterChangeHook>[0]) {
  if (doc.status !== 'won' || previousDoc?.status === 'won' || !doc.partner || doc.rewardEntry) return doc
  const partner = typeof doc.partner === 'object' ? doc.partner.id : doc.partner
  const sale = { amount: doc.saleAmount, litres: doc.saleLitres }
  let data: Record<string, unknown> | null = null
  if (doc.partnerRole === 'own') {
    data = { partner, kind: 'purchase', status: 'approved', amount: doc.saleAmount, litres: doc.saleLitres, invoiceNumber: doc.saleInvoice, location: doc.location, quote: doc.id, source: 'system' }
  } else if (doc.partnerRole === 'referral') {
    const rules = await loadRules(req.payload, req)
    const points = customerReferralPoints(sale, rules, rules.customerReferral)
    if (points > 0) data = { partner, kind: 'customer_referral', status: 'approved', points, quote: doc.id, source: 'system', note: doc.reference }
  }
  if (!data) return doc
  try {
    const tx = await req.payload.create({ collection: 'points-transactions', data: data as never, req, overrideAccess: true })
    await req.payload.update({ collection: 'quote-requests', id: doc.id, data: { rewardEntry: tx.id }, req, overrideAccess: true, context: { disableRevalidate: true } })
  } catch (err) {
    // e.g. the invoice was already recorded at the counter: never double-award.
    req.payload.logger.warn({ err }, `partner reward skipped for ${doc.reference}`)
  }
  return doc
}

/** Internal store for the rate limiter. Hidden from the admin. */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  admin: { hidden: true },
  access: { read: nobody, create: nobody, update: nobody, delete: nobody },
  indexes: [{ fields: ['key', 'createdAt'] }],
  fields: [{ name: 'key', type: 'text', required: true, index: true }],
}
