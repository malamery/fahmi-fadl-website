import type { CollectionConfig } from 'payload'

import { ADMIN_GROUPS, L, anyone, isEditor, revalidateAfterChange, revalidateAfterDelete } from '../shared'

const webp = { format: 'webp' as const, options: { quality: 82 } }

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: L('Image', 'صورة'), plural: L('Images', 'الصور') },
  admin: { group: ADMIN_GROUPS.content, defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  upload: {
    // SVG is excluded on purpose: it can carry scripts.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: webp },
      { name: 'card', width: 800, formatOptions: webp },
      { name: 'wide', width: 1600, formatOptions: webp },
      { name: 'og', width: 1200, height: 630, position: 'centre', formatOptions: { format: 'jpeg', options: { quality: 85 } } },
    ],
    adminThumbnail: 'thumbnail',
    formatOptions: webp,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      label: L('Alternative text', 'النص البديل'),
      admin: { description: L('Describe the image for screen readers and SEO.', 'صف الصورة لقارئات الشاشة ومحركات البحث.') },
    },
    { name: 'caption', type: 'text', localized: true, label: L('Caption', 'التعليق') },
  ],
}
