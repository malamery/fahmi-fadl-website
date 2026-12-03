import type { Field, GlobalConfig } from 'payload'

import { uiDefaults, uiGlobalSlug } from '@/i18n/ui-defaults'

import { ADMIN_GROUPS, L, TOKENS_HINT, anyone, isStaffUser, isEditor, linkGroup, revalidateGlobal, validateHref, validateWebUrl } from '../shared'

const hooks = { afterChange: [revalidateGlobal] }

/* ------------------------------------------------------------------ */
/* Site settings: identity, contact, SEO, analytics, leads             */
/* ------------------------------------------------------------------ */

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: L('Site settings', 'إعدادات الموقع'),
  admin: { group: ADMIN_GROUPS.settings },
  access: { read: anyone, update: isEditor },
  hooks,
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Identity', 'الهوية'),
          fields: [
            { name: 'siteName', type: 'text', required: true, localized: true, label: L('Company name', 'اسم المنشأة') },
            { name: 'shortName', type: 'text', localized: true, label: L('Short name', 'الاسم المختصر') },
            { name: 'tagline', type: 'text', localized: true, label: L('Tagline', 'الشعار النصي') },
            { name: 'foundedYear', type: 'number', label: L('Founded (year)', 'سنة التأسيس') },
            {
              type: 'row',
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media', label: L('Logo (light backgrounds)', 'الشعار (خلفية فاتحة)') },
                { name: 'logoDark', type: 'upload', relationTo: 'media', label: L('Logo (dark backgrounds)', 'الشعار (خلفية داكنة)') },
              ],
            },
            { name: 'quotePath', type: 'text', defaultValue: '/quote', label: L('Quote request page path', 'مسار صفحة طلب عرض السعر') },
            { name: 'privacyPath', type: 'text', defaultValue: '/privacy', label: L('Privacy page path', 'مسار صفحة الخصوصية') },
          ],
        },
        {
          label: L('Contact', 'التواصل'),
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', label: L('Main phone', 'الهاتف الرئيسي') },
                {
                  name: 'whatsapp',
                  type: 'text',
                  label: L('WhatsApp number', 'رقم واتساب'),
                  admin: { description: L('International format, e.g. +9677XXXXXXXX', 'بالصيغة الدولية مثل ‎+9677XXXXXXXX') },
                },
                { name: 'email', type: 'email', label: L('Public email', 'البريد العام') },
              ],
            },
            { name: 'whatsappMessage', type: 'text', localized: true, label: L('Default WhatsApp message', 'رسالة واتساب الافتراضية') },
            { name: 'address', type: 'textarea', localized: true, label: L('Head office address', 'عنوان المركز الرئيسي') },
            { name: 'hours', type: 'text', localized: true, label: L('Opening hours', 'ساعات الدوام') },
            { name: 'registryNumber', type: 'text', label: L('Commercial registry no.', 'رقم السجل التجاري') },
            {
              name: 'social',
              type: 'array',
              label: L('Social media', 'التواصل الاجتماعي'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'platform',
                      type: 'select',
                      required: true,
                      label: L('Platform', 'المنصة'),
                      options: ['facebook', 'instagram', 'x', 'tiktok', 'youtube', 'snapchat', 'linkedin', 'telegram'].map((v) => ({ label: v, value: v })),
                    },
                    { name: 'url', type: 'text', required: true, label: L('Link', 'الرابط'), validate: validateWebUrl },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: L('SEO', 'محركات البحث'),
          fields: [
            {
              name: 'seo',
              admin: { description: TOKENS_HINT },
              type: 'group',
              label: false,
              fields: [
                { name: 'titleTemplate', type: 'text', localized: true, label: L('Title template', 'قالب العنوان'), admin: { description: L('Use %s for the page title, e.g. "%s | Fahmi Fadl".', 'استخدم %s مكان عنوان الصفحة، مثل "%s | فهمي فضل".') } },
                { name: 'defaultTitle', type: 'text', localized: true, label: L('Default title', 'العنوان الافتراضي') },
                { name: 'defaultDescription', type: 'textarea', localized: true, maxLength: 300, label: L('Default description', 'الوصف الافتراضي') },
                { name: 'keywords', type: 'text', localized: true, label: L('Keywords', 'الكلمات المفتاحية') },
                { name: 'ogImage', type: 'upload', relationTo: 'media', label: L('Default share image (1200×630)', 'صورة المشاركة الافتراضية (1200×630)') },
                {
                  name: 'allowIndexing',
                  type: 'checkbox',
                  defaultValue: true,
                  label: L('Allow search engines to index the site', 'السماح لمحركات البحث بأرشفة الموقع'),
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'googleVerification', type: 'text', label: L('Google Search Console code', 'رمز Google Search Console') },
                    { name: 'bingVerification', type: 'text', label: L('Bing Webmaster code', 'رمز Bing Webmaster') },
                  ],
                },
                { name: 'twitterHandle', type: 'text', label: L('X / Twitter handle', 'حساب X') },
                {
                  name: 'businessType',
                  type: 'select',
                  defaultValue: 'HomeAndConstructionBusiness',
                  label: L('Structured data business type', 'نوع النشاط للبيانات المنظمة'),
                  options: ['HomeAndConstructionBusiness', 'HardwareStore', 'Store', 'LocalBusiness'].map((v) => ({ label: v, value: v })),
                },
                {
                  name: 'excludeFromSitemap',
                  type: 'array',
                  label: L('Paths excluded from sitemap', 'مسارات مستثناة من خريطة الموقع'),
                  fields: [{ name: 'path', type: 'text', required: true }],
                },
              ],
            },
          ],
        },
        {
          label: L('Languages', 'اللغات'),
          fields: [
            {
              name: 'englishEnabled',
              type: 'checkbox',
              defaultValue: false,
              label: L('Publish the English site (/en)', 'نشر النسخة الإنجليزية (/en)'),
              admin: { description: L('Turn on once English content is ready.', 'فعّلها عند اكتمال المحتوى الإنجليزي.') },
            },
          ],
        },
        {
          label: L('Leads & analytics', 'الطلبات والإحصاءات'),
          fields: [
            {
              name: 'leadRecipients',
              type: 'array',
              label: L('Emails that receive new requests', 'البريد الذي يستلم الطلبات الجديدة'),
              access: { read: ({ req }) => isStaffUser(req) },
              fields: [{ name: 'email', type: 'email', required: true }],
            },
            {
              name: 'analytics',
              type: 'group',
              label: L('Analytics', 'الإحصاءات'),
              fields: [
                { name: 'vercel', type: 'checkbox', defaultValue: true, label: L('Vercel Web Analytics (cookieless)', 'إحصاءات Vercel (بدون ملفات تعريف)') },
                { name: 'gaMeasurementId', type: 'text', label: L('Google Analytics 4 ID (optional)', 'معرّف Google Analytics 4 (اختياري)'), admin: { description: L('Adds cookies. Update the privacy page if used.', 'يضيف ملفات تعريف ارتباط؛ حدّث صفحة الخصوصية عند استخدامه.') } },
              ],
            },
          ],
        },
      ],
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Header & footer                                                     */
/* ------------------------------------------------------------------ */

export const Header: GlobalConfig = {
  slug: 'header',
  label: L('Header & menu', 'الرأس والقائمة'),
  admin: { group: ADMIN_GROUPS.settings },
  access: { read: anyone, update: isEditor },
  hooks,
  fields: [
    {
      name: 'nav',
      type: 'array',
      label: L('Menu items', 'عناصر القائمة'),
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', localized: true, required: true, label: L('Text', 'النص') },
            { name: 'href', type: 'text', required: true, label: L('Link', 'الرابط'), validate: validateHref },
            {
              name: 'menu',
              type: 'select',
              defaultValue: 'none',
              label: L('Dropdown', 'قائمة منسدلة'),
              options: [
                { label: L('None', 'بدون'), value: 'none' },
                { label: L('Product families', 'عائلات المنتجات'), value: 'families' },
              ],
            },
          ],
        },
      ],
    },
    linkGroup('cta', L('Header button', 'زر الرأس')),
    {
      name: 'productsMenuFooter',
      type: 'array',
      label: L('Extra links under the products dropdown', 'روابط إضافية أسفل قائمة المنتجات'),
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', localized: true, required: true, label: L('Text', 'النص') },
            { name: 'href', type: 'text', required: true, label: L('Link', 'الرابط'), validate: validateHref },
          ],
        },
      ],
    },
  ],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: L('Footer', 'التذييل'),
  admin: { group: ADMIN_GROUPS.settings },
  access: { read: anyone, update: isEditor },
  hooks,
  fields: [
    { name: 'about', type: 'textarea', localized: true, label: L('About text', 'نبذة') },
    {
      name: 'columns',
      type: 'array',
      label: L('Link columns', 'أعمدة الروابط'),
      maxRows: 4,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'title', type: 'text', localized: true, required: true, label: L('Title', 'العنوان') },
            {
              name: 'source',
              type: 'select',
              defaultValue: 'custom',
              label: L('Links come from', 'مصدر الروابط'),
              options: [
                { label: L('Links below', 'الروابط أدناه'), value: 'custom' },
                { label: L('Branches (auto)', 'الفروع (تلقائي)'), value: 'branches' },
                { label: L('Agents (auto)', 'الوكلاء (تلقائي)'), value: 'agents' },
                { label: L('Product families (auto)', 'عائلات المنتجات (تلقائي)'), value: 'families' },
              ],
            },
          ],
        },
        {
          name: 'links',
          type: 'array',
          label: L('Links', 'الروابط'),
          admin: { condition: (_, s) => s?.source === 'custom' },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', localized: true, required: true, label: L('Text', 'النص') },
                { name: 'href', type: 'text', required: true, label: L('Link', 'الرابط'), validate: validateHref },
              ],
            },
          ],
        },
      ],
    },
    { name: 'bottomNote', type: 'text', localized: true, label: L('Bottom note', 'ملاحظة سفلية') },
  ],
}

/* ------------------------------------------------------------------ */
/* Interface text — generated from the defaults so nothing is missed    */
/* ------------------------------------------------------------------ */

const GROUP_LABELS: Record<string, { en: string; ar: string }> = {
  common: L('General', 'عام'),
  orderList: L('Order list', 'قائمة الطلب'),
  products: L('Products', 'المنتجات'),
  finder: L('Surface finder', 'دليل الاختيار'),
  calculator: L('Calculator', 'الحاسبة'),
  locations: L('Branches', 'الفروع'),
  quote: L('Quote form', 'نموذج عرض السعر'),
  technician: L('Technician form', 'نموذج الفنيين'),
  articles: L('Articles', 'المقالات'),
  loyalty: L('Loyalty program', 'برنامج الولاء'),
  account: L('Partner account', 'حساب الشريك'),
  partner: L('Partner types & orders', 'أنواع الشركاء والطلبات'),
}

/**
 * One global per section. Postgres limits a function call to 100 arguments,
 * and Payload reads every localized column of a table in one call, so a
 * single global holding all ~160 strings cannot be read back.
 */
export const uiGlobals: GlobalConfig[] = Object.entries(uiDefaults).map(([group, entries]) => ({
  slug: uiGlobalSlug(group),
  label: GROUP_LABELS[group] ?? L(group, group),
  admin: {
    group: ADMIN_GROUPS.texts,
    description: L(
      'Buttons, labels and messages on the site. Empty fields use the built-in default shown as the placeholder.',
      'الأزرار والعناوين والرسائل في الموقع. الحقول الفارغة تستخدم النص الافتراضي الظاهر كتلميح.',
    ),
  },
  access: { read: anyone, update: isEditor },
  hooks,
  fields: Object.entries(entries).map(
    ([key, pair]): Field => ({
      name: key,
      type: 'text',
      localized: true,
      label: { en: key, ar: (pair as { ar: string }).ar.slice(0, 60) },
      admin: { placeholder: (pair as { ar: string }).ar, description: (pair as { en: string }).en },
    }),
  ),
}))

export const globals = [SiteSettings, Header, Footer, ...uiGlobals]
