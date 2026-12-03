import type { CollectionConfig, Where } from 'payload'

import { previewPath } from '../preview'
import {
  ADMIN_GROUPS,
  L,
  hasRole,
  isEditor,
  revalidateAfterChange,
  revalidateAfterDelete,
  slugField,
} from '../shared'

/** Counts words in a Lexical JSON tree. */
export function lexicalWordCount(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  const n = node as { text?: unknown; children?: unknown[]; root?: unknown }
  let count = typeof n.text === 'string' ? n.text.split(/\s+/).filter(Boolean).length : 0
  if (n.root) count += lexicalWordCount(n.root)
  if (Array.isArray(n.children)) for (const c of n.children) count += lexicalWordCount(c)
  return count
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  labels: { singular: L('Tip / article', 'نصيحة / مقال'), plural: L('Tips & articles', 'النصائح والمقالات') },
  admin: {
    group: ADMIN_GROUPS.content,
    useAsTitle: 'title',
    defaultColumns: ['title', 'reviewStatus', '_status', 'publishedAt'],
    livePreview: { url: ({ data, locale }) => previewPath(`/tips/${data?.slug ?? ''}`, locale?.code) },
    preview: (data, { locale }) => previewPath(`/tips/${data?.slug ?? ''}`, locale),
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 30 },
  access: {
    // Visitors only ever see articles that are both published AND reviewed (accuracy requirement).
    read: ({ req }) =>
      hasRole(req, 'admin', 'editor')
        ? true
        : ({ and: [{ _status: { equals: 'published' } }, { reviewStatus: { equals: 'approved' } }] } as Where),
    create: isEditor,
    update: isEditor,
    delete: isEditor,
    readVersions: isEditor,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
    beforeChange: [
      ({ data }) => {
        const words = lexicalWordCount(data?.body)
        if (words) data.readingTime = Math.max(1, Math.round(words / 200))
        if (!data.publishedAt && data._status === 'published') data.publishedAt = new Date().toISOString()
        return data
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: L('Title', 'العنوان') },
    slugField(),
    { name: 'excerpt', type: 'textarea', localized: true, label: L('Excerpt', 'الملخص') },
    { name: 'body', type: 'richText', localized: true, label: L('Body', 'المحتوى') },
    { name: 'cover', type: 'upload', relationTo: 'media', label: L('Cover image', 'صورة الغلاف') },
    {
      name: 'reviewStatus',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      label: L('Technical review', 'المراجعة الفنية'),
      options: [
        { label: L('Draft', 'مسودة'), value: 'draft' },
        { label: L('In review', 'قيد المراجعة'), value: 'review' },
        { label: L('Approved', 'معتمد'), value: 'approved' },
      ],
      admin: {
        position: 'sidebar',
        description: L(
          'Only approved articles appear on the public site.',
          'لا تظهر في الموقع إلا المقالات المعتمدة.',
        ),
      },
    },
    {
      name: 'audience',
      type: 'select',
      defaultValue: 'public',
      label: L('Audience', 'الجمهور'),
      options: [
        { label: L('Public', 'عام'), value: 'public' },
        { label: L('Technicians', 'المعلمون والفنيون'), value: 'technicians' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', type: 'date', index: true, label: L('Published on', 'تاريخ النشر'), admin: { position: 'sidebar' } },
    {
      name: 'readingTime',
      type: 'number',
      label: L('Reading time (min)', 'مدة القراءة (دقيقة)'),
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
}
