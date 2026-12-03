import type { CollectionConfig } from 'payload'

import { ADMIN_GROUPS, L, anyone, isEditor, revalidateAfterChange, revalidateAfterDelete } from '../shared'

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: L('Document', 'مستند'), plural: L('Documents (PDF)', 'المستندات (PDF)') },
  admin: { group: ADMIN_GROUPS.catalog, useAsTitle: 'title', defaultColumns: ['title', 'kind', 'updatedAt'] },
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  upload: { mimeTypes: ['application/pdf'] },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true, label: L('Title', 'العنوان') },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'dataSheet',
      label: L('Type', 'النوع'),
      options: [
        { label: L('Technical data sheet', 'ورقة فنية'), value: 'dataSheet' },
        { label: L('Safety data sheet', 'ورقة بيانات السلامة'), value: 'safetySheet' },
        { label: L('Certificate', 'شهادة'), value: 'certificate' },
        { label: L('Agency document', 'وثيقة الوكالة'), value: 'agency' },
        { label: L('Catalogue', 'كتالوج'), value: 'catalogue' },
      ],
    },
  ],
}
