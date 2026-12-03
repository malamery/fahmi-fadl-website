import type { CollectionConfig } from 'payload'

import { ADMIN_GROUPS, L, ROLES, hasRole, isAdmin, isStaffUser, isAdminField } from '../shared'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: L('User', 'مستخدم'), plural: L('Users', 'المستخدمون') },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role', 'updatedAt'],
    group: ADMIN_GROUPS.system,
  },
  auth: {
    // Brute-force protection: lock the account for 15 minutes after 5 failed attempts.
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60, // 8 hours
    useAPIKey: false,
    cookies: { sameSite: 'Strict', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    // Admins manage everyone; staff can read and update only themselves.
    read: ({ req }) => (hasRole(req, 'admin') ? true : isStaffUser(req) ? { id: { equals: req.user!.id } } : false),
    create: isAdmin,
    update: ({ req }) => (hasRole(req, 'admin') ? true : isStaffUser(req) ? { id: { equals: req.user!.id } } : false),
    delete: isAdmin,
    admin: ({ req }) => isStaffUser(req),
  },
  hooks: {
    beforeChange: [
      // The very first account is always an admin, so a fresh install can be set up.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) data.role = 'admin'
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, label: L('Full name', 'الاسم الكامل') },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
      label: L('Role', 'الصلاحية'),
      options: ROLES.map((r) => ({
        value: r,
        label: {
          admin: L('Administrator — everything', 'مدير — كل الصلاحيات'),
          editor: L('Editor — website content', 'محرر — محتوى الموقع'),
          sales: L('Sales — quote requests', 'مبيعات — طلبات عروض الأسعار'),
        }[r],
      })),
      admin: { position: 'sidebar' },
    },
  ],
}
