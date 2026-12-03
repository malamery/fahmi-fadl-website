import type { CollectionConfig } from 'payload'

import { pageBlocks } from '../blocks'
import { ADMIN_GROUPS, L, TOKENS_HINT, isEditor, publishedOrEditor, revalidateAfterChange, revalidateAfterDelete, slugField } from '../shared'
import { previewPath } from '../preview'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: L('Page', 'صفحة'), plural: L('Pages', 'الصفحات') },
  admin: {
    group: ADMIN_GROUPS.content,
    description: TOKENS_HINT,
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    livePreview: { url: ({ data, locale }) => previewPath(data?.slug === 'home' ? '/' : `/${data?.slug ?? ''}`, locale?.code) },
    preview: (data, { locale }) => previewPath(data?.slug === 'home' ? '/' : `/${data?.slug ?? ''}`, locale),
  },
  versions: { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 30 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: isEditor, readVersions: isEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: L('Title', 'العنوان') },
    slugField({
      admin: {
        position: 'sidebar',
        description: L('Use "home" for the home page.', 'استخدم "home" للصفحة الرئيسية.'),
      },
    }),
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Header', 'رأس الصفحة'),
          fields: [
            { name: 'intro', type: 'textarea', localized: true, label: L('Intro', 'المقدمة') },
            {
              name: 'showHeader',
              type: 'checkbox',
              defaultValue: true,
              label: L('Show page title and breadcrumbs', 'إظهار العنوان ومسار التنقل'),
            },
            { name: 'lastUpdated', type: 'text', localized: true, label: L('“Last updated” note', 'ملاحظة «آخر تحديث»') },
          ],
        },
        {
          label: L('Content', 'المحتوى'),
          fields: [{ name: 'layout', type: 'blocks', blocks: pageBlocks, label: L('Sections', 'الأقسام') }],
        },
      ],
    },
  ],
}
