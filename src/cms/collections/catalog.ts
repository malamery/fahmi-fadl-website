import type { CollectionConfig } from 'payload'

import { previewPath } from '../preview'
import {
  blockDeleteWhenUsed,
  ADMIN_GROUPS,
  L,
  anyone,
  iconField,
  isEditor,
  orderField,
  publishedOrEditor,
  revalidateAfterChange,
  revalidateAfterDelete,
  slugField,
} from '../shared'

const hooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }

export const ProductFamilies: CollectionConfig = {
  slug: 'product-families',
  labels: { singular: L('Product family', 'عائلة منتجات'), plural: L('Product families', 'عائلات المنتجات') },
  admin: {
    group: ADMIN_GROUPS.catalog,
    useAsTitle: 'name',
    defaultColumns: ['name', 'slug', 'order', '_status'],
    livePreview: { url: ({ data, locale }) => previewPath(`/products/${data?.slug ?? ''}`, locale?.code) },
    preview: (data, { locale }) => previewPath(`/products/${data?.slug ?? ''}`, locale),
  },
  defaultSort: 'order',
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 20 },
  access: { read: publishedOrEditor, create: isEditor, update: isEditor, delete: isEditor, readVersions: isEditor },
  hooks: {
    ...hooks,
    beforeDelete: [blockDeleteWhenUsed([{ collection: 'products', field: 'family', label: L('products', 'منتجات') }])],
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: L('Name', 'الاسم') },
    slugField(),
    orderField,
    iconField('icon', 'sidebar'),
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Overview', 'نظرة عامة'),
          fields: [
            { name: 'summary', type: 'textarea', localized: true, label: L('Short summary', 'ملخص قصير') },
            { name: 'description', type: 'richText', localized: true, label: L('Description', 'الوصف') },
            { name: 'image', type: 'upload', relationTo: 'media', label: L('Image', 'الصورة') },
          ],
        },
        {
          label: L('Relations', 'الارتباطات'),
          fields: [
            {
              name: 'surfaces',
              type: 'relationship',
              relationTo: 'surfaces',
              hasMany: true,
              label: L('Typical surfaces', 'الأسطح المعتادة'),
            },
            {
              name: 'related',
              type: 'relationship',
              relationTo: 'product-families',
              hasMany: true,
              label: L('Related families', 'عائلات ذات صلة'),
              admin: { description: L('Leave empty to show all other families.', 'اتركه فارغًا لعرض كل العائلات الأخرى.') },
            },
            {
              name: 'products',
              type: 'join',
              collection: 'products',
              on: 'family',
              label: L('Items in this family', 'الأصناف في هذه العائلة'),
            },
          ],
        },
      ],
    },
  ],
}

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: L('Product item', 'صنف'), plural: L('Product items', 'الأصناف') },
  admin: {
    group: ADMIN_GROUPS.catalog,
    useAsTitle: 'name',
    defaultColumns: ['name', 'family', 'code', 'active'],
    listSearchableFields: ['name', 'code'],
  },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks,
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: L('Name', 'الاسم') },
    {
      type: 'row',
      fields: [
        { name: 'family', type: 'relationship', relationTo: 'product-families', required: true, label: L('Family', 'العائلة') },
        { name: 'code', type: 'text', label: L('Manufacturer code', 'رمز المصنّع') },
      ],
    },
    { name: 'description', type: 'textarea', localized: true, label: L('Description', 'الوصف') },
    {
      name: 'packSizes',
      type: 'array',
      label: L('Pack sizes', 'العبوات'),
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'size', type: 'text', required: true, label: L('Size', 'الحجم') },
            {
              name: 'unit',
              type: 'select',
              defaultValue: 'L',
              label: L('Unit', 'الوحدة'),
              options: [
                { label: L('Litre', 'لتر'), value: 'L' },
                { label: L('Gallon', 'جالون'), value: 'gal' },
                { label: L('Kilogram', 'كجم'), value: 'kg' },
                { label: L('Drum', 'برميل'), value: 'drum' },
              ],
            },
          ],
        },
      ],
    },
    { name: 'finishes', type: 'text', localized: true, label: L('Finish / colours', 'اللمعة والألوان') },
    { name: 'dataSheet', type: 'relationship', relationTo: 'documents', label: L('Technical data sheet', 'الورقة الفنية') },
    { name: 'image', type: 'upload', relationTo: 'media', label: L('Image', 'الصورة') },
    { name: 'availabilityNote', type: 'text', localized: true, label: L('Availability note', 'ملاحظة التوفر') },
    orderField,
    { name: 'active', type: 'checkbox', index: true, defaultValue: true, label: L('Show on website', 'إظهار في الموقع'), admin: { position: 'sidebar' } },
  ],
}

export const Surfaces: CollectionConfig = {
  slug: 'surfaces',
  labels: { singular: L('Surface', 'سطح'), plural: L('Surfaces (finder)', 'الأسطح (دليل الاختيار)') },
  admin: { group: ADMIN_GROUPS.catalog, useAsTitle: 'label', defaultColumns: ['label', 'families', 'order'] },
  defaultSort: 'order',
  access: { read: anyone, create: isEditor, update: isEditor, delete: isEditor },
  hooks,
  fields: [
    { name: 'label', type: 'text', required: true, localized: true, label: L('Label', 'الاسم') },
    { name: 'hint', type: 'text', localized: true, label: L('Hint', 'تلميح') },
    {
      name: 'families',
      type: 'relationship',
      relationTo: 'product-families',
      hasMany: true,
      required: true,
      label: L('Suggested families', 'العائلات المقترحة'),
    },
    iconField(),
    orderField,
  ],
}
