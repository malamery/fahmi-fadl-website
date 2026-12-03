import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { ar } from '@payloadcms/translations/languages/ar'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig, type Field } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Articles } from './cms/collections/Articles'
import { ProductFamilies, Products, Surfaces } from './cms/collections/catalog'
import { Documents } from './cms/collections/Documents'
import { QuoteRequests, RateLimits } from './cms/collections/leads'
import { loyaltyCollections } from './cms/collections/loyalty'
import { LoyaltySettings } from './cms/globals/loyalty'
import { Locations } from './cms/collections/Locations'
import { Media } from './cms/collections/Media'
import { Pages } from './cms/collections/Pages'
import { Users } from './cms/collections/Users'
import { globals } from './cms/globals'
import { ADMIN_GROUPS, L, isEditor, revalidateAfterChange, revalidateAfterDelete } from './cms/shared'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
const isProd = process.env.NODE_ENV === 'production'

if (isProd && (!process.env.PAYLOAD_SECRET || process.env.PAYLOAD_SECRET.length < 32)) {
  throw new Error('PAYLOAD_SECRET must be set to at least 32 random characters in production.')
}

/** Extra SEO controls next to the plugin's title / description / image. */
const seoExtraFields: Field[] = [
  {
    name: 'canonical',
    type: 'text',
    label: L('Canonical URL (optional)', 'الرابط الأساسي (اختياري)'),
    admin: { description: L('Only if this content also lives elsewhere.', 'فقط إن كان المحتوى منشورًا في مكان آخر.') },
  },
  {
    name: 'noIndex',
    type: 'checkbox',
    defaultValue: false,
    label: L('Hide from search engines (noindex)', 'إخفاء عن محركات البحث (noindex)'),
  },
]

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || 'dev-only-secret-change-me-0123456789abcdef',
  // Only our own origin may call the API with cookies.
  cors: [serverURL],
  csrf: [serverURL],

  admin: {
    user: Users.slug,
    // Gravatar would load an outside image (and is blocked by our CSP anyway).
    avatar: 'default',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' — Fahmi Fadl CMS',
      icons: [{ rel: 'icon', type: 'image/png', url: '/favicon.png' }],
      robots: 'noindex, nofollow',
    },
    components: {
      graphics: { Logo: '/cms/admin/Brand#Logo', Icon: '/cms/admin/Brand#Icon' },
      beforeDashboard: ['/cms/admin/Dashboard#Dashboard'],
    },
    dateFormat: 'yyyy-MM-dd HH:mm',
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 820, height: 1180 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },

  // Admin UI language: Arabic (RTL) by default, English available from the account menu.
  i18n: { supportedLanguages: { ar, en }, fallbackLanguage: 'ar' },

  // Content language: every text field marked `localized` has Arabic and English values.
  localization: {
    locales: [
      { code: 'ar', label: { ar: 'العربية', en: 'Arabic' }, rtl: true },
      { code: 'en', label: { ar: 'الإنجليزية', en: 'English' } },
    ],
    defaultLocale: 'ar',
    fallback: true,
  },

  collections: [
    Pages,
    Articles,
    Media,
    ProductFamilies,
    Products,
    Surfaces,
    Documents,
    Locations,
    QuoteRequests,
    ...loyaltyCollections,
    Users,
    RateLimits,
  ],
  globals: [...globals, LoyaltySettings],

  editor: lexicalEditor(),
  graphQL: { disable: true }, // REST + Local API only: smaller attack surface.
  maxDepth: 4,
  defaultDepth: 1,
  upload: { limits: { fileSize: 15 * 1024 * 1024 } },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },

  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // In production the schema is changed ONLY by committed migrations, applied on boot.
    push: !isProd && process.env.PAYLOAD_DB_PUSH !== 'false',
    prodMigrations: migrations,
  }),

  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'noreply@fahmifadl.com',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'Fahmi Fadl Website',
      })
    : undefined,

  sharp,

  // Scheduled publishing runs on a Vercel Cron that calls /api/payload-jobs/run with CRON_SECRET.
  jobs: {
    access: {
      run: ({ req }) =>
        (req.user as { collection?: string } | null)?.collection === 'users' ||
        (Boolean(process.env.CRON_SECRET) && req.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}`),
    },
    tasks: [],
  },

  plugins: [
    seoPlugin({
      collections: ['pages', 'product-families', 'articles'],
      globals: [],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => doc?.title || doc?.name || '',
      generateDescription: ({ doc }) => doc?.intro || doc?.summary || doc?.excerpt || '',
      generateURL: ({ doc, collectionConfig }) => {
        const base = collectionConfig?.slug === 'articles' ? '/tips/' : collectionConfig?.slug === 'product-families' ? '/products/' : '/'
        return `${serverURL}${doc?.slug === 'home' ? '/' : `${base}${doc?.slug ?? ''}`}`
      },
      fields: ({ defaultFields }) => [...defaultFields, ...seoExtraFields],
    }),
    redirectsPlugin({
      collections: ['pages', 'product-families', 'articles'],
      redirectTypes: ['301', '302'],
      overrides: {
        labels: { singular: L('Redirect', 'إعادة توجيه'), plural: L('Redirects', 'إعادات التوجيه') },
        admin: { group: ADMIN_GROUPS.settings },
        access: { read: () => true, create: isEditor, update: isEditor, delete: isEditor },
        hooks: { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] },
      },
    }),
    ...(process.env.BLOB_READ_WRITE_TOKEN
      ? [
          vercelBlobStorage({
            collections: { media: true, documents: true, 'partner-files': true },
            addRandomSuffix: true,
            token: process.env.BLOB_READ_WRITE_TOKEN,
          }),
        ]
      : []),
  ],
})
