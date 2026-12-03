import type { Payload } from 'payload'

type Props = {
  payload: Payload
  i18n: { language: string }
  user?: { name?: string; role?: string } | null
}

const copy = {
  ar: {
    hello: 'أهلًا',
    intro: 'كل محتوى الموقع يُدار من هنا: الصفحات والمنتجات والفروع والنصائح والنصوص ومحركات البحث.',
    newQuotes: 'طلبات عروض أسعار جديدة',
    monthQuotes: 'طلبات هذا الشهر',
    newPartners: 'شركاء بانتظار الاعتماد',
    pendingClaims: 'فواتير شركاء للمراجعة',
    openRedemptions: 'طلبات مكافآت مفتوحة',
    monthPoints: 'نقاط مُنحت هذا الشهر',
    recordPurchase: 'تسجيل مشتريات لشريك',
    loyalty: 'إعدادات برنامج الولاء',
    articles: 'نصائح منشورة',
    quick: 'اختصارات',
    openQuotes: 'فتح الطلبات الجديدة',
    editHome: 'تعديل الصفحة الرئيسية',
    families: 'عائلات المنتجات',
    branches: 'الفروع والوكلاء',
    settings: 'إعدادات الموقع ومحركات البحث',
    texts: 'نصوص الواجهة',
    viewSite: 'عرض الموقع',
  },
  en: {
    hello: 'Welcome',
    intro: 'All website content is managed here: pages, products, branches, tips, interface text and SEO.',
    newQuotes: 'New quote requests',
    monthQuotes: 'Requests this month',
    newPartners: 'Partners awaiting approval',
    pendingClaims: 'Partner invoices to review',
    openRedemptions: 'Open reward requests',
    monthPoints: 'Points awarded this month',
    recordPurchase: 'Record a partner purchase',
    loyalty: 'Loyalty program settings',
    articles: 'Published tips',
    quick: 'Shortcuts',
    openQuotes: 'Open new requests',
    editHome: 'Edit home page',
    families: 'Product families',
    branches: 'Branches & agents',
    settings: 'Site & SEO settings',
    texts: 'Interface text',
    viewSite: 'View website',
  },
}

export async function Dashboard({ payload, i18n, user }: Props) {
  const t = i18n?.language === 'en' ? copy.en : copy.ar
  const role = user?.role
  const canSeeLeads = role === 'admin' || role === 'sales'
  const monthStart = new Date()
  monthStart.setUTCDate(1)
  monthStart.setUTCHours(0, 0, 0, 0)

  const [newQuotes, monthQuotes, newPartners, articles, home, pendingClaims, openRedemptions, monthEarned] = await Promise.all([
    canSeeLeads ? payload.count({ collection: 'quote-requests', where: { status: { equals: 'new' } } }) : null,
    canSeeLeads
      ? payload.count({ collection: 'quote-requests', where: { createdAt: { greater_than_equal: monthStart.toISOString() } } })
      : null,
    canSeeLeads ? payload.count({ collection: 'partners', where: { status: { equals: 'pending' } } }) : null,
    payload.count({ collection: 'articles', where: { _status: { equals: 'published' } } }),
    payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0, draft: true }),
    canSeeLeads ? payload.count({ collection: 'points-transactions', where: { status: { equals: 'pending' } } }) : null,
    canSeeLeads ? payload.count({ collection: 'redemptions', where: { status: { in: ['requested', 'approved', 'ready'] } } }) : null,
    canSeeLeads
      ? payload.find({
          collection: 'points-transactions',
          where: { and: [{ status: { equals: 'approved' } }, { points: { greater_than: 0 } }, { createdAt: { greater_than_equal: monthStart.toISOString() } }] },
          pagination: false,
          depth: 0,
          select: { points: true },
        })
      : null,
  ])
  const pointsThisMonth = monthEarned?.docs.reduce((sum, d) => sum + (d.points ?? 0), 0) ?? 0

  const stats = [
    newQuotes && { label: t.newQuotes, value: newQuotes.totalDocs, href: '/admin/collections/quote-requests?where[status][equals]=new', accent: true },
    monthQuotes && { label: t.monthQuotes, value: monthQuotes.totalDocs, href: '/admin/collections/quote-requests' },
    newPartners && { label: t.newPartners, value: newPartners.totalDocs, href: '/admin/collections/partners?where[status][equals]=pending', accent: newPartners.totalDocs > 0 },
    pendingClaims && { label: t.pendingClaims, value: pendingClaims.totalDocs, href: '/admin/collections/points-transactions?where[status][equals]=pending', accent: pendingClaims.totalDocs > 0 },
    openRedemptions && { label: t.openRedemptions, value: openRedemptions.totalDocs, href: '/admin/collections/redemptions' },
    monthEarned && { label: t.monthPoints, value: pointsThisMonth, href: '/admin/collections/points-transactions' },
    { label: t.articles, value: articles.totalDocs, href: '/admin/collections/articles' },
  ].filter(Boolean) as { label: string; value: number; href: string; accent?: boolean }[]

  const homeId = home.docs[0]?.id
  const links = [
    canSeeLeads && { label: t.openQuotes, href: '/admin/collections/quote-requests?where[status][equals]=new' },
    canSeeLeads && { label: t.recordPurchase, href: '/admin/collections/points-transactions/create' },
    role === 'admin' && { label: t.loyalty, href: '/admin/globals/loyalty-settings' },
    role !== 'sales' && homeId && { label: t.editHome, href: `/admin/collections/pages/${homeId}` },
    role !== 'sales' && { label: t.families, href: '/admin/collections/product-families' },
    role !== 'sales' && { label: t.branches, href: '/admin/collections/locations' },
    role !== 'sales' && { label: t.settings, href: '/admin/globals/site-settings' },
    role !== 'sales' && { label: t.texts, href: '/admin/globals/ui-common' },
    { label: t.viewSite, href: '/', external: true },
  ].filter(Boolean) as { label: string; href: string; external?: boolean }[]

  return (
    <section className="ff-dash">
      <div className="ff-dash__hero">
        <div>
          <p className="ff-dash__eyebrow">{t.hello}{user?.name ? `، ${user.name}` : ''}</p>
          <p className="ff-dash__intro">{t.intro}</p>
        </div>
      </div>
      <div className="ff-dash__stats">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`ff-dash__stat${s.accent ? ' is-accent' : ''}`}>
            <span className="ff-dash__value">{s.value}</span>
            <span className="ff-dash__label">{s.label}</span>
          </a>
        ))}
      </div>
      <h2 className="ff-dash__title">{t.quick}</h2>
      <div className="ff-dash__links">
        {links.map((l) => (
          <a key={l.href} href={l.href} target={l.external ? '_blank' : undefined} rel={l.external ? 'noopener' : undefined}>
            {l.label}
          </a>
        ))}
      </div>
    </section>
  )
}
