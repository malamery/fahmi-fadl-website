import type { Block } from 'payload'

import { L, headingFields, iconField, linkGroup } from '../shared'

/**
 * Page-builder blocks. Editors compose any page from these.
 * Text inside blocks is localized field-by-field, so one layout serves both languages.
 * Each block has a matching renderer in `src/components/blocks`.
 */

const patternField = {
  name: 'pattern',
  type: 'select' as const,
  label: L('Background pattern', 'نقش الخلفية'),
  defaultValue: 'navy',
  options: [
    { label: L('Navy', 'كحلي'), value: 'navy' },
    { label: L('Teal', 'أخضر مزرق'), value: 'teal' },
    { label: L('None', 'بدون'), value: 'none' },
  ],
}

export const HeroBlock: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  labels: { singular: L('Hero', 'الواجهة الرئيسية'), plural: L('Heroes', 'الواجهات') },
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, label: L('Eyebrow', 'سطر علوي') },
    { name: 'title', type: 'text', localized: true, required: true, label: L('Title', 'العنوان') },
    { name: 'subtitle', type: 'textarea', localized: true, label: L('Subtitle', 'النص') },
    linkGroup('primaryCta', L('Primary button', 'الزر الرئيسي')),
    linkGroup('secondaryCta', L('Secondary button', 'الزر الثانوي')),
    patternField,
    { name: 'image', type: 'upload', relationTo: 'media', label: L('Image (replaces pattern)', 'صورة (بدل النقش)') },
  ],
}

export const StatsBlock: Block = {
  slug: 'stats',
  interfaceName: 'StatsBlock',
  labels: { singular: L('Key figures', 'أرقام رئيسية'), plural: L('Key figures', 'أرقام رئيسية') },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: L('Figures', 'الأرقام'),
      minRows: 1,
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'metric',
              type: 'select',
              label: L('Source', 'المصدر'),
              defaultValue: 'custom',
              options: [
                { label: L('Custom value', 'قيمة يدوية'), value: 'custom' },
                { label: L('Founded year (settings)', 'سنة التأسيس (الإعدادات)'), value: 'founded' },
                { label: L('Branch count (auto)', 'عدد الفروع (تلقائي)'), value: 'branches' },
                { label: L('Agent count (auto)', 'عدد الوكلاء (تلقائي)'), value: 'agents' },
                { label: L('Product family count (auto)', 'عدد العائلات (تلقائي)'), value: 'families' },
              ],
            },
            {
              name: 'value',
              type: 'text',
              label: L('Value', 'القيمة'),
              admin: { condition: (_, s) => s?.metric === 'custom' },
            },
            { name: 'label', type: 'text', localized: true, required: true, label: L('Label', 'الوصف') },
          ],
        },
      ],
    },
  ],
}

export const FamiliesListBlock: Block = {
  slug: 'familiesList',
  interfaceName: 'FamiliesListBlock',
  labels: { singular: L('Product families', 'عائلات المنتجات'), plural: L('Product families', 'عائلات المنتجات') },
  fields: [
    ...headingFields(),
    linkGroup('link', L('Link', 'رابط')),
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'list',
      label: L('Layout', 'الشكل'),
      options: [
        { label: L('Numbered list', 'قائمة مرقمة'), value: 'list' },
        { label: L('Cards with “add to order”', 'بطاقات مع «أضف للطلب»'), value: 'cards' },
      ],
    },
  ],
}

export const SurfaceFinderBlock: Block = {
  slug: 'surfaceFinder',
  interfaceName: 'SurfaceFinderBlock',
  labels: { singular: L('Surface finder', 'دليل اختيار السطح'), plural: L('Surface finders', 'أدلة الاختيار') },
  fields: [...headingFields(), { name: 'anchor', type: 'text', defaultValue: 'finder', label: L('Anchor id', 'معرف الرابط') }],
}

export const CalculatorBlock: Block = {
  slug: 'calculator',
  interfaceName: 'CalculatorBlock',
  labels: { singular: L('Paint calculator', 'حاسبة الدهان'), plural: L('Paint calculators', 'حاسبات الدهان') },
  fields: headingFields(),
}

export const NetworkMapBlock: Block = {
  slug: 'networkMap',
  interfaceName: 'NetworkMapBlock',
  labels: { singular: L('Network overview', 'شبكة المركز'), plural: L('Network overviews', 'شبكات') },
  fields: [...headingFields(), linkGroup('link', L('Link', 'رابط'))],
}

export const LocationsDirectoryBlock: Block = {
  slug: 'locationsDirectory',
  interfaceName: 'LocationsDirectoryBlock',
  labels: { singular: L('Branches directory', 'دليل الفروع'), plural: L('Branches directories', 'أدلة الفروع') },
  fields: [
    { name: 'showFilters', type: 'checkbox', defaultValue: true, label: L('Show city filter', 'إظهار تصفية المدن') },
    { name: 'showNearest', type: 'checkbox', defaultValue: true, label: L('Show “nearest branch”', 'إظهار «أقرب فرع»') },
  ],
}

export const StepsBlock: Block = {
  slug: 'steps',
  interfaceName: 'StepsBlock',
  labels: { singular: L('Steps', 'خطوات'), plural: L('Steps', 'خطوات') },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      label: L('Steps', 'الخطوات'),
      minRows: 1,
      fields: [
        { name: 'title', type: 'text', localized: true, required: true, label: L('Title', 'العنوان') },
        { name: 'body', type: 'textarea', localized: true, label: L('Text', 'النص') },
      ],
    },
  ],
}

export const FeatureBlock: Block = {
  slug: 'feature',
  interfaceName: 'FeatureBlock',
  labels: { singular: L('Feature with tags', 'قسم مع وسوم'), plural: L('Features', 'أقسام') },
  fields: [
    ...headingFields(),
    { name: 'tags', type: 'array', label: L('Tags', 'الوسوم'), fields: [{ name: 'label', type: 'text', localized: true, required: true, label: L('Tag', 'الوسم') }] },
    linkGroup('link', L('Link', 'رابط')),
  ],
}

export const LatestArticlesBlock: Block = {
  slug: 'latestArticles',
  interfaceName: 'LatestArticlesBlock',
  labels: { singular: L('Latest tips', 'أحدث النصائح'), plural: L('Latest tips', 'أحدث النصائح') },
  fields: [
    ...headingFields(),
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 12, label: L('How many', 'العدد') },
    linkGroup('link', L('Link', 'رابط')),
  ],
}

export const ArticlesIndexBlock: Block = {
  slug: 'articlesIndex',
  interfaceName: 'ArticlesIndexBlock',
  labels: { singular: L('All tips list', 'قائمة كل النصائح'), plural: L('Tips lists', 'قوائم النصائح') },
  fields: [
    {
      name: 'audience',
      type: 'select',
      defaultValue: 'all',
      label: L('Audience', 'الجمهور'),
      options: [
        { label: L('All', 'الكل'), value: 'all' },
        { label: L('Public', 'عام'), value: 'public' },
        { label: L('Technicians', 'المعلمون والفنيون'), value: 'technicians' },
      ],
    },
  ],
}

export const CtaBlock: Block = {
  slug: 'cta',
  interfaceName: 'CtaBlock',
  labels: { singular: L('Call to action band', 'شريط دعوة'), plural: L('Call to action bands', 'أشرطة دعوة') },
  fields: [
    { name: 'heading', type: 'text', localized: true, required: true, label: L('Heading', 'العنوان') },
    { name: 'body', type: 'textarea', localized: true, label: L('Text', 'النص') },
    linkGroup('primary', L('Primary button', 'الزر الرئيسي')),
    linkGroup('secondary', L('Secondary button', 'الزر الثانوي')),
    { ...patternField, defaultValue: 'teal' },
  ],
}

export const RichTextBlock: Block = {
  slug: 'richText',
  interfaceName: 'RichTextBlock',
  labels: { singular: L('Text', 'نص'), plural: L('Text', 'نصوص') },
  fields: [
    { name: 'content', type: 'richText', localized: true, required: true, label: L('Content', 'المحتوى') },
    {
      name: 'width',
      type: 'select',
      defaultValue: 'narrow',
      label: L('Width', 'العرض'),
      options: [
        { label: L('Reading width', 'عرض القراءة'), value: 'narrow' },
        { label: L('Full width', 'عرض كامل'), value: 'wide' },
      ],
    },
  ],
}

export const CardsBlock: Block = {
  slug: 'cards',
  interfaceName: 'CardsBlock',
  labels: { singular: L('Cards', 'بطاقات'), plural: L('Cards', 'بطاقات') },
  fields: [
    ...headingFields(),
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      label: L('Columns', 'الأعمدة'),
      options: ['1', '2', '3'].map((v) => ({ label: v, value: v })),
    },
    {
      name: 'items',
      type: 'array',
      label: L('Cards', 'البطاقات'),
      minRows: 1,
      fields: [
        iconField(),
        { name: 'title', type: 'text', localized: true, required: true, label: L('Title', 'العنوان') },
        { name: 'body', type: 'textarea', localized: true, label: L('Text', 'النص') },
        linkGroup('link', L('Link', 'رابط')),
      ],
    },
  ],
}

export const TimelineBlock: Block = {
  slug: 'timeline',
  interfaceName: 'TimelineBlock',
  labels: { singular: L('Timeline', 'محطات'), plural: L('Timelines', 'محطات') },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      label: L('Milestones', 'المحطات'),
      fields: [
        { name: 'label', type: 'text', localized: true, required: true, label: L('Date / label', 'التاريخ') },
        { name: 'text', type: 'textarea', localized: true, required: true, label: L('Text', 'النص') },
      ],
    },
  ],
}

export const ChecklistBlock: Block = {
  slug: 'checklist',
  interfaceName: 'ChecklistBlock',
  labels: { singular: L('Numbered checklist', 'قائمة خطوات مرقمة'), plural: L('Checklists', 'قوائم') },
  fields: [
    ...headingFields(),
    { name: 'items', type: 'array', label: L('Items', 'البنود'), fields: [{ name: 'text', type: 'text', localized: true, required: true, label: L('Text', 'النص') }] },
    { name: 'note', type: 'text', localized: true, label: L('Note', 'ملاحظة') },
  ],
}

export const DefinitionsBlock: Block = {
  slug: 'definitions',
  interfaceName: 'DefinitionsBlock',
  labels: { singular: L('Term list', 'قائمة مصطلحات'), plural: L('Term lists', 'قوائم مصطلحات') },
  fields: [
    ...headingFields(),
    {
      name: 'items',
      type: 'array',
      label: L('Terms', 'المصطلحات'),
      fields: [
        { name: 'term', type: 'text', localized: true, required: true, label: L('Term', 'المصطلح') },
        { name: 'description', type: 'textarea', localized: true, required: true, label: L('Description', 'الشرح') },
      ],
    },
    { name: 'note', type: 'text', localized: true, label: L('Note', 'ملاحظة') },
  ],
}

export const DocumentsBlock: Block = {
  slug: 'documents',
  interfaceName: 'DocumentsBlock',
  labels: { singular: L('Documents / logos', 'مستندات وشعارات'), plural: L('Documents', 'مستندات') },
  fields: [
    ...headingFields(),
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, label: L('Images / logos', 'صور وشعارات') },
    { name: 'documents', type: 'relationship', relationTo: 'documents', hasMany: true, label: L('Files', 'الملفات') },
    { name: 'emptyText', type: 'text', localized: true, label: L('Text when empty', 'نص عند عدم وجود ملفات') },
  ],
}

export const MediaBlock: Block = {
  slug: 'media',
  interfaceName: 'MediaBlock',
  labels: { singular: L('Image', 'صورة'), plural: L('Images', 'صور') },
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', label: L('Image', 'الصورة') },
    { name: 'caption', type: 'text', localized: true, label: L('Caption', 'التعليق') },
  ],
}

export const QuoteFormBlock: Block = {
  slug: 'quoteForm',
  interfaceName: 'QuoteFormBlock',
  labels: { singular: L('Quote request form', 'نموذج طلب عرض السعر'), plural: L('Quote forms', 'نماذج') },
  fields: [
    {
      name: 'projectTypes',
      type: 'array',
      label: L('Project types', 'أنواع المشاريع'),
      minRows: 1,
      fields: [{ name: 'label', type: 'text', localized: true, required: true, label: L('Label', 'النص') }],
    },
  ],
}

export const TechnicianFormBlock: Block = {
  slug: 'technicianForm',
  interfaceName: 'TechnicianFormBlock',
  labels: { singular: L('Partner sign-up (loyalty program)', 'تسجيل الشركاء (معلّمون ومقاولون ومكاتب)'), plural: L('Partner sign-up forms', 'نماذج تسجيل الشركاء') },
  fields: [
    ...headingFields(),
    {
      name: 'specialties',
      type: 'array',
      label: L('Specialties', 'التخصصات'),
      minRows: 1,
      fields: [{ name: 'label', type: 'text', localized: true, required: true, label: L('Label', 'النص') }],
    },
    { name: 'privacyNote', type: 'textarea', localized: true, label: L('Privacy note', 'ملاحظة الخصوصية') },
    { name: 'disclaimer', type: 'textarea', localized: true, label: L('Disclaimer', 'إخلاء مسؤولية') },
  ],
}

export const ContactDetailsBlock: Block = {
  slug: 'contactDetails',
  interfaceName: 'ContactDetailsBlock',
  labels: { singular: L('Contact details', 'بيانات التواصل'), plural: L('Contact details', 'بيانات التواصل') },
  fields: [
    { name: 'heading', type: 'text', localized: true, label: L('Heading', 'العنوان') },
    { name: 'quoteNote', type: 'text', localized: true, label: L('Quote note', 'ملاحظة عرض السعر') },
    { name: 'showQr', type: 'checkbox', defaultValue: true, label: L('Show QR code', 'إظهار رمز QR') },
    { name: 'qrTitle', type: 'text', localized: true, label: L('QR title', 'عنوان رمز QR') },
    { name: 'qrText', type: 'text', localized: true, label: L('QR text', 'نص رمز QR') },
    { name: 'showPrintableList', type: 'checkbox', defaultValue: true, label: L('Show printable branch list', 'إظهار قائمة الفروع للطباعة') },
    { name: 'printableTitle', type: 'text', localized: true, label: L('Printable list title', 'عنوان القائمة') },
  ],
}

export const LoyaltyProgramBlock: Block = {
  slug: 'loyaltyProgram',
  interfaceName: 'LoyaltyProgramBlock',
  labels: { singular: L('Loyalty program', 'برنامج الولاء'), plural: L('Loyalty program', 'برنامج الولاء') },
  admin: {
    // Wording, tiers and rewards come from "Loyalty program" settings and the rewards catalog.
  },
  fields: [
    {
      name: 'show',
      type: 'select',
      hasMany: true,
      defaultValue: ['intro', 'earning', 'types', 'steps', 'tiers', 'rewards', 'faq', 'terms'],
      label: L('Sections to show', 'الأقسام المعروضة'),
      admin: {
        description: L(
          'Content comes from Loyalty program settings and the Rewards catalog. Hidden from visitors until the program is switched on.',
          'المحتوى يأتي من إعدادات برنامج الولاء وكتالوج المكافآت. يظل مخفيًا عن الزوار حتى تفعيل البرنامج.',
        ),
      },
      options: [
        { value: 'intro', label: L('Introduction', 'المقدمة') },
        { value: 'types', label: L('Partner types', 'أنواع الشركاء') },
        { value: 'steps', label: L('How it works', 'كيف يعمل') },
        { value: 'earning', label: L('Earning rules', 'طريقة جمع النقاط') },
        { value: 'tiers', label: L('Tiers', 'الفئات') },
        { value: 'rewards', label: L('Rewards', 'المكافآت') },
        { value: 'faq', label: L('Questions', 'الأسئلة') },
        { value: 'terms', label: L('Terms', 'الشروط') },
      ],
    },
  ],
}

export const pageBlocks: Block[] = [
  HeroBlock,
  StatsBlock,
  FamiliesListBlock,
  SurfaceFinderBlock,
  CalculatorBlock,
  NetworkMapBlock,
  LocationsDirectoryBlock,
  StepsBlock,
  FeatureBlock,
  LatestArticlesBlock,
  ArticlesIndexBlock,
  CtaBlock,
  RichTextBlock,
  CardsBlock,
  TimelineBlock,
  ChecklistBlock,
  DefinitionsBlock,
  DocumentsBlock,
  MediaBlock,
  QuoteFormBlock,
  TechnicianFormBlock,
  LoyaltyProgramBlock,
  ContactDetailsBlock,
]
