import type { CollectionConfig } from 'payload'

import { ADMIN_GROUPS, L, isEditor, isStaffUser, orderField, revalidateAfterChange, revalidateAfterDelete, slugField, validateWebUrl } from '../shared'

export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: { singular: L('Location', 'موقع'), plural: L('Branches & agents', 'الفروع والوكلاء') },
  admin: {
    group: ADMIN_GROUPS.network,
    useAsTitle: 'name',
    defaultColumns: ['name', 'type', 'city', 'published', 'order'],
  },
  defaultSort: 'order',
  access: {
    read: ({ req }) => (isStaffUser(req) ? true : { published: { equals: true } }),
    create: isEditor,
    update: isEditor,
    delete: isEditor,
  },
  hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, label: L('Display name', 'الاسم الظاهر') },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          index: true,
          defaultValue: 'branch',
          label: L('Type', 'النوع'),
          options: [
            { label: L('Head office', 'المركز الرئيسي'), value: 'hq' },
            { label: L('Branch', 'فرع'), value: 'branch' },
            { label: L('Agent', 'وكيل'), value: 'agent' },
            { label: L('Coming soon', 'قادم'), value: 'upcoming' },
          ],
        },
        { name: 'city', type: 'text', required: true, localized: true, label: L('City', 'المدينة') },
      ],
    },
    slugField({
      label: L('Anchor id', 'معرّف الرابط'),
      admin: { position: 'sidebar', description: L('Used in links like /branches#br-tarim', 'يُستخدم في روابط مثل /branches#br-tarim') },
    }),
    orderField,
    { name: 'published', type: 'checkbox', index: true, defaultValue: true, label: L('Published', 'منشور'), admin: { position: 'sidebar' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: L('Contact', 'التواصل'),
          fields: [
            { name: 'address', type: 'textarea', localized: true, label: L('Address', 'العنوان') },
            {
              name: 'phones',
              type: 'array',
              label: L('Phone numbers', 'أرقام الهاتف'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'number',
                      type: 'text',
                      required: true,
                      label: L('Number', 'الرقم'),
                      admin: { description: L('International format preferred, e.g. +967 5 445333', 'يُفضّل بالصيغة الدولية مثل ‎+967 5 445333') },
                    },
                    { name: 'label', type: 'text', localized: true, label: L('Label', 'الوصف') },
                  ],
                },
              ],
            },
            { name: 'whatsapp', type: 'text', label: L('WhatsApp (international)', 'واتساب (صيغة دولية)') },
            { name: 'email', type: 'email', label: L('Email', 'البريد') },
            {
              name: 'notifyLeads',
              type: 'checkbox',
              defaultValue: false,
              label: L('Email quote requests for this city to this location', 'أرسل طلبات هذه المدينة إلى بريد هذا الموقع'),
            },
          ],
        },
        {
          label: L('Map & hours', 'الخريطة والدوام'),
          fields: [
            {
              name: 'geo',
              type: 'group',
              label: L('Map pin', 'موقع الخريطة'),
              admin: { description: L('Used for “nearest branch”. Copy from Google Maps.', 'يُستخدم في «أقرب فرع». انسخه من خرائط Google.') },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'lat', type: 'number', min: -90, max: 90, label: L('Latitude', 'خط العرض') },
                    { name: 'lng', type: 'number', min: -180, max: 180, label: L('Longitude', 'خط الطول') },
                  ],
                },
              ],
            },
            { name: 'mapsUrl', type: 'text', label: L('Google Maps link', 'رابط خرائط Google'), validate: validateWebUrl },
            {
              name: 'hours',
              type: 'array',
              label: L('Opening hours', 'ساعات الدوام'),
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'days', type: 'text', localized: true, required: true, label: L('Days', 'الأيام') },
                    { name: 'time', type: 'text', localized: true, required: true, label: L('Time', 'الوقت') },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: L('Notes', 'ملاحظات'),
          fields: [{ name: 'notes', type: 'textarea', localized: true, label: L('Public note', 'ملاحظة ظاهرة') }],
        },
      ],
    },
  ],
}
