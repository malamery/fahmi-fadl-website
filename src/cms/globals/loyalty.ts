import type { GlobalConfig } from 'payload'

import { ADMIN_GROUPS, L, anyone, hasRole, iconField, isAdminField, revalidateGlobal } from '../shared'

/**
 * Partners' loyalty program: the switch, the rules and the public wording.
 * Rules (how points are earned, tiers) can be changed by admins only.
 */
export const LoyaltySettings: GlobalConfig = {
  slug: 'loyalty-settings',
  label: L('Partner program', 'إعدادات برنامج الشركاء'),
  admin: { group: ADMIN_GROUPS.loyalty },
  access: { read: anyone, update: ({ req }) => hasRole(req, 'admin', 'editor') },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      label: L('Program is live on the website', 'البرنامج منشور في الموقع'),
      access: { update: isAdminField },
      admin: {
        description: L(
          'Off: the program page and partner accounts are hidden from visitors (staff can still preview). Sign-ups are still collected.',
          'عند الإيقاف: صفحة البرنامج وحسابات الشركاء مخفية عن الزوار (ويمكن للموظفين المعاينة). التسجيلات تُستقبل كالمعتاد.',
        ),
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Wording', 'النصوص'),
          fields: [
            { name: 'programName', type: 'text', localized: true, required: true, label: L('Program name', 'اسم البرنامج') },
            { name: 'tagline', type: 'text', localized: true, label: L('Tagline', 'العبارة التعريفية') },
            { name: 'intro', type: 'textarea', localized: true, label: L('Introduction', 'المقدمة') },
            {
              name: 'steps',
              type: 'array',
              label: L('How it works', 'كيف يعمل البرنامج'),
              maxRows: 6,
              admin: { components: { RowLabel: '/cms/admin/RowLabel#NamedRowLabel' } },
              fields: [
                { name: 'title', type: 'text', localized: true, required: true, label: L('Title', 'العنوان') },
                { name: 'text', type: 'textarea', localized: true, label: L('Text', 'النص') },
                iconField(),
              ],
            },
            {
              name: 'faq',
              type: 'array',
              label: L('Questions & answers', 'أسئلة وأجوبة'),
              admin: { components: { RowLabel: '/cms/admin/RowLabel#NamedRowLabel' } },
              fields: [
                { name: 'question', type: 'text', localized: true, required: true, label: L('Question', 'السؤال') },
                { name: 'answer', type: 'textarea', localized: true, required: true, label: L('Answer', 'الجواب') },
              ],
            },
            { name: 'terms', type: 'richText', localized: true, label: L('Program terms', 'شروط البرنامج') },
            {
              name: 'passwordHelp',
              type: 'textarea',
              localized: true,
              label: L('Forgot-password help', 'تعليمات نسيان كلمة المرور'),
              admin: { description: L('Shown on the sign-in page.', 'تظهر في صفحة الدخول.') },
            },
          ],
        },
        {
          label: L('Partner types', 'أنواع الشركاء'),
          fields: [
            {
              name: 'partnerTypes',
              type: 'array',
              label: L('Partner types', 'أنواع الشركاء'),
              admin: {
                description: L(
                  'Who can join, how each type is named on the site, and an optional points multiplier per type.',
                  'من يمكنه الانضمام، واسم كل نوع في الموقع، ومضاعف نقاط اختياري لكل نوع.',
                ),
                components: { RowLabel: '/cms/admin/RowLabel#NamedRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'key',
                      type: 'select',
                      required: true,
                      label: L('Type', 'النوع'),
                      options: [
                        { value: 'painter', label: L('Painter / technician', 'معلّم / فني') },
                        { value: 'contractor', label: L('Contractor', 'مقاول') },
                        { value: 'engineering_office', label: L('Engineering office', 'مكتب هندسي') },
                      ],
                    },
                    { name: 'enabled', type: 'checkbox', defaultValue: true, label: L('Open for sign-up', 'التسجيل مفتوح') },
                    { name: 'multiplier', type: 'number', min: 0.1, max: 5, defaultValue: 1, label: L('Points multiplier', 'مضاعف النقاط') },
                    { name: 'signupBonus', type: 'number', min: 0, label: L('Welcome bonus (overrides)', 'مكافأة ترحيب خاصة') },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', localized: true, required: true, label: L('Name on the site', 'الاسم في الموقع') },
                    { name: 'description', type: 'text', localized: true, label: L('Short description', 'وصف قصير') },
                  ],
                },
                { name: 'benefits', type: 'textarea', localized: true, label: L('Benefits (one per line)', 'المزايا (سطر لكل ميزة)') },
              ],
            },
          ],
        },
        {
          label: L('Rules', 'القواعد'),
          fields: [
            {
              name: 'rules',
              type: 'group',
              label: false,
              access: { update: isAdminField },
              admin: {
                description: L(
                  'Only admins can change the rules. Changes apply to new entries; approved points are never recalculated.',
                  'المدير فقط يغيّر القواعد. التغيير يسري على القيود الجديدة، ولا تُعاد حسبة النقاط المعتمدة.',
                ),
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'basis',
                      type: 'select',
                      required: true,
                      defaultValue: 'amount',
                      label: L('Earn points by', 'احتساب النقاط حسب'),
                      options: [
                        { value: 'amount', label: L('Invoice amount', 'مبلغ الفاتورة') },
                        { value: 'litres', label: L('Litres bought', 'اللترات المشتراة') },
                      ],
                    },
                    { name: 'unitSize', type: 'number', min: 0, label: L('Per (amount or litres)', 'لكل (مبلغ أو لترات)'), admin: { description: L('e.g. 1000', 'مثل 1000') } },
                    { name: 'pointsPerUnit', type: 'number', min: 0, label: L('Points earned', 'النقاط المكتسبة'), admin: { description: L('e.g. 1', 'مثل 1') } },
                    { name: 'currencyLabel', type: 'text', localized: true, label: L('Currency label', 'اسم العملة') },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'signupBonus', type: 'number', min: 0, defaultValue: 0, label: L('Welcome bonus', 'مكافأة الترحيب') },
                    { name: 'referralBonus', type: 'number', min: 0, defaultValue: 0, label: L('Partner invite bonus', 'مكافأة دعوة شريك جديد') },
                    {
                      name: 'claimMaxAgeDays',
                      type: 'number',
                      min: 0,
                      defaultValue: 30,
                      label: L('Claim window (days)', 'مهلة إضافة الفاتورة (أيام)'),
                      admin: { description: L('How old an invoice can be when a partner adds it. 0 = no limit.', 'أقدم فاتورة يمكن للشريك إضافتها. 0 = بلا حد.') },
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'allowClaims', type: 'checkbox', defaultValue: true, label: L('Partners can add invoices themselves (staff review them)', 'يمكن للشريك إضافة فواتيره بنفسه (يراجعها الموظف)') },
                    { name: 'requireReceipt', type: 'checkbox', defaultValue: false, label: L('Require a receipt photo', 'إلزام صورة الفاتورة') },
                  ],
                },
                {
                  name: 'customerReferral',
                  type: 'group',
                  label: L('Customer referrals', 'إحالة العملاء'),
                  admin: {
                    description: L(
                      'A partner sends a customer (by form or by their referral link). When staff mark that request as Won and enter the sale, the partner earns these points.',
                      'يحيل الشريك عميلًا (بالنموذج أو برابط الإحالة). عندما يغيّر الموظف حالة الطلب إلى «تم البيع» ويدخل قيمة البيع، يكسب الشريك هذه النقاط.',
                    ),
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'enabled', type: 'checkbox', defaultValue: true, label: L('Reward customer referrals', 'مكافأة إحالة العملاء') },
                        {
                          name: 'mode',
                          type: 'select',
                          defaultValue: 'percent',
                          label: L('Reward', 'نوع المكافأة'),
                          options: [
                            { value: 'percent', label: L('Share of the sale points', 'نسبة من نقاط البيع') },
                            { value: 'fixed', label: L('Fixed points per sale', 'نقاط ثابتة لكل بيع') },
                          ],
                        },
                        { name: 'percent', type: 'number', min: 0, max: 100, defaultValue: 50, label: L('Share (%)', 'النسبة (%)'), admin: { condition: (_, s) => s?.mode !== 'fixed' } },
                        { name: 'fixedPoints', type: 'number', min: 0, defaultValue: 0, label: L('Points per sale', 'النقاط لكل بيع'), admin: { condition: (_, s) => s?.mode === 'fixed' } },
                        { name: 'attributionDays', type: 'number', min: 0, defaultValue: 30, label: L('Link valid for (days)', 'صلاحية رابط الإحالة (أيام)') },
                      ],
                    },
                  ],
                },
                {
                  name: 'tiers',
                  type: 'array',
                  label: L('Tiers', 'الفئات'),
                  labels: { singular: L('Tier', 'فئة'), plural: L('Tiers', 'الفئات') },
                  admin: {
                    description: L(
                      'Based on lifetime points. Start the first tier at 0.',
                      'تعتمد على إجمالي النقاط المكتسبة. ابدأ الفئة الأولى من 0.',
                    ),
                    initCollapsed: true,
                    components: { RowLabel: '/cms/admin/RowLabel#NamedRowLabel' },
                  },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        { name: 'key', type: 'text', required: true, label: L('Key', 'المفتاح'), admin: { description: L('Latin, e.g. silver', 'بحروف لاتينية، مثل silver') } },
                        { name: 'name', type: 'text', localized: true, required: true, label: L('Name', 'الاسم') },
                        { name: 'minPoints', type: 'number', required: true, min: 0, label: L('From (lifetime points)', 'من (إجمالي النقاط)') },
                        { name: 'multiplier', type: 'number', min: 1, max: 5, defaultValue: 1, label: L('Points multiplier', 'مضاعف النقاط') },
                        {
                          name: 'color',
                          type: 'select',
                          defaultValue: 'teal',
                          label: L('Colour', 'اللون'),
                          options: ['bronze', 'silver', 'gold', 'teal', 'navy'].map((v) => ({ value: v, label: v })),
                        },
                      ],
                    },
                    { name: 'perks', type: 'textarea', localized: true, label: L('Benefits (one per line)', 'المزايا (سطر لكل ميزة)') },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
