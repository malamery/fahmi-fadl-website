import Link from 'next/link'

import { CmsImage } from '@/components/ui/CmsImage'
import { AddToOrderButton } from '@/components/ui/client'
import { BrandIcon, ChevronIcon, Section, SectionHeading, SmartLink } from '@/components/ui/primitives'
import { RichText } from '@/components/ui/RichText'
import { interpolate } from '@/domain/numbers'
import { localizeHref, type Locale } from '@/i18n/config'
import { getArticles, getFamilies, getLiveFacts, getLocations, getSettings, getUi } from '@/infrastructure/content/queries'
import type {
  Article,
  ArticlesIndexBlock,
  CardsBlock,
  ChecklistBlock,
  CtaBlock,
  DefinitionsBlock,
  DocumentsBlock,
  FamiliesListBlock,
  FeatureBlock,
  HeroBlock,
  LatestArticlesBlock,
  MediaBlock,
  RichTextBlock,
  StatsBlock,
  StepsBlock,
  TimelineBlock,
} from '@/payload-types'

export type BlockProps<T> = { block: T; locale: Locale; first?: boolean }

const hasLink = (l?: { label?: string | null; href?: string | null } | null): l is { label: string; href: string } =>
  Boolean(l?.label && l?.href)

/* ------------------------------------------------------------------ */

export function Hero({ block, locale, first }: BlockProps<HeroBlock>) {
  const pattern = block.pattern ?? 'navy'
  const Heading = first ? 'h1' : 'h2'
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="grid md:grid-cols-[1fr_minmax(0,0.33fr)]">
        <div className="container-ff py-16 md:py-24 md:pe-12">
          {block.eyebrow && (
            <p className="mb-4 flex items-center gap-3 text-ink-2">
              <span className="accent-bar" />
              {block.eyebrow}
            </p>
          )}
          <Heading className="max-w-3xl text-4xl leading-tight md:text-6xl">{block.title}</Heading>
          {block.subtitle && <p className="mt-6 max-w-2xl text-lg text-ink-2 md:text-xl">{block.subtitle}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            {hasLink(block.primaryCta) && (
              <SmartLink href={block.primaryCta.href} locale={locale} className="btn btn-primary">
                {block.primaryCta.label}
              </SmartLink>
            )}
            {hasLink(block.secondaryCta) && (
              <SmartLink href={block.secondaryCta.href} locale={locale} className="btn btn-outline">
                {block.secondaryCta.label}
              </SmartLink>
            )}
          </div>
        </div>
        {block.image && typeof block.image === 'object' ? (
          <div className="relative min-h-64">
            <CmsImage media={block.image} fill priority={first} sizes="(min-width: 768px) 33vw, 100vw" />
          </div>
        ) : pattern !== 'none' ? (
          <div aria-hidden="true" className={`min-h-40 md:min-h-full ${pattern === 'teal' ? 'pattern-teal' : 'pattern-navy'}`} />
        ) : null}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export async function Stats({ block, locale }: BlockProps<StatsBlock>) {
  const facts = await getLiveFacts(locale)
  const valueOf = (metric: string | null | undefined, value?: string | null) => {
    switch (metric) {
      case 'founded':
      case 'branches':
      case 'agents':
      case 'families':
        return facts[metric] !== undefined ? String(facts[metric]) : '—'
      default:
        return value ?? ''
    }
  }
  return (
    <section className="border-b border-line">
      <dl className="container-ff grid grid-cols-2 md:grid-cols-4">
        {(block.items ?? []).map((item, i) => (
          <div key={item.id ?? i} className={`py-8 text-center ${i > 0 ? 'md:border-s md:border-line' : ''} ${i % 2 ? 'border-s border-line md:border-s' : ''}`}>
            <dt className="order-2 text-ink-2">{item.label}</dt>
            <dd className="num order-1 text-4xl font-semibold text-ink">{valueOf(item.metric, item.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export async function FamiliesList({ block, locale }: BlockProps<FamiliesListBlock>) {
  const families = await getFamilies(locale)
  const h = (p: string) => localizeHref(p, locale)
  const action = hasLink(block.link) ? (
    <SmartLink href={block.link.href} locale={locale} className="link-underline font-semibold">
      {block.link.label}
    </SmartLink>
  ) : null

  if (block.variant === 'cards') {
    return (
      <Section>
        <SectionHeading heading={block.heading} intro={block.intro} action={action} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {families.map((f, i) => (
            <li key={f.id} className="card group relative flex flex-col p-5 transition-shadow hover:shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-card bg-surface">
                  <BrandIcon name={f.icon} size={26} />
                </span>
                <span className="num text-sm text-ink-2">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <Link href={h(`/products/${f.slug}`)} className="text-lg font-semibold after:absolute after:inset-0 group-hover:text-teal">
                <h3>{f.name}</h3>
              </Link>
              {f.summary && <p className="mt-1 flex-1 text-sm text-ink-2">{f.summary}</p>}
              <div className="relative z-10 mt-4">
                <AddToOrderButton item={{ key: `f${f.id}`, label: f.name, familyId: f.id, href: `/products/${f.slug}` }} className="btn btn-outline w-full text-sm" />
              </div>
            </li>
          ))}
        </ul>
      </Section>
    )
  }

  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} action={action} />
      <ol className="divide-y divide-line border-y border-line">
        {families.map((f, i) => (
          <li key={f.id}>
            <Link href={h(`/products/${f.slug}`)} className="group flex items-center gap-4 py-5 transition-colors hover:bg-surface/60 md:gap-6 md:px-3">
              <span className="num w-8 text-sm text-ink-2">{String(i + 1).padStart(2, '0')}</span>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-card bg-surface transition-colors group-hover:bg-teal-soft">
                <BrandIcon name={f.icon} size={24} />
              </span>
              <span className="flex-1">
                <span className="block text-lg font-semibold group-hover:text-teal">{f.name}</span>
                {f.summary && <span className="text-ink-2">{f.summary}</span>}
              </span>
              <ChevronIcon className="text-ink-2 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </li>
        ))}
      </ol>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function Steps({ block }: BlockProps<StepsBlock>) {
  const items = block.items ?? []
  return (
    <Section tone="surface">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <ol className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {items.map((s, i) => (
          <li key={s.id ?? i} className="relative">
            <div className="mb-4 flex items-center gap-3">
              <span className="num grid h-11 w-11 place-items-center rounded-full border-2 border-teal font-semibold">{i + 1}</span>
              {i < items.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-line lg:block" />}
            </div>
            <h3 className="text-lg">{s.title}</h3>
            {s.body && <p className="mt-1 text-ink-2">{s.body}</p>}
          </li>
        ))}
      </ol>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function Feature({ block, locale }: BlockProps<FeatureBlock>) {
  return (
    <Section>
      <div className="grid items-center gap-10 overflow-hidden rounded-panel bg-navy text-white md:grid-cols-[1.3fr_1fr]">
        <div className="p-8 md:p-12">
          <span className="accent-bar mb-4" />
          {block.heading && <h2 className="text-2xl md:text-3xl">{block.heading}</h2>}
          {block.intro && <p className="mt-3 text-white/80">{block.intro}</p>}
          {(block.tags ?? []).length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {block.tags!.map((t, i) => (
                <li key={t.id ?? i} className="rounded-full border border-white/25 px-4 py-1.5 text-sm">
                  {t.label}
                </li>
              ))}
            </ul>
          )}
          {hasLink(block.link) && (
            <SmartLink href={block.link.href} locale={locale} className="btn btn-accent mt-8">
              {block.link.label}
            </SmartLink>
          )}
        </div>
        <div aria-hidden="true" className="pattern-navy hidden h-full min-h-72 md:block" />
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function ArticleCard({ article, locale, minutesLabel, draftLabel }: { article: Article; locale: Locale; minutesLabel: string; draftLabel: string }) {
  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      {article.cover && typeof article.cover === 'object' && (
        <div className="relative aspect-[16/9]">
          <CmsImage media={article.cover} fill sizes="(min-width: 1024px) 33vw, 100vw" />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {article.reviewStatus !== 'approved' && (
          <span className="mb-2 self-start rounded border border-amber-500 px-2 text-xs text-amber-700 dark:text-amber-300">{draftLabel}</span>
        )}
        <h3 className="text-lg">
          <Link href={localizeHref(`/tips/${article.slug}`, locale)} className="after:absolute after:inset-0 group-hover:text-teal">
            {article.title}
          </Link>
        </h3>
        {article.excerpt && <p className="mt-2 flex-1 text-ink-2">{article.excerpt}</p>}
        {article.readingTime ? <p className="mt-4 text-sm text-ink-2">{interpolate(minutesLabel, { n: article.readingTime })}</p> : null}
      </div>
    </article>
  )
}

export async function LatestArticles({ block, locale }: BlockProps<LatestArticlesBlock>) {
  const [articles, ui] = await Promise.all([getArticles(locale, { limit: block.limit ?? 3 }), getUi(locale)])
  if (articles.length === 0) return null
  return (
    <Section tone="surface">
      <SectionHeading
        heading={block.heading}
        intro={block.intro}
        action={
          hasLink(block.link) ? (
            <SmartLink href={block.link.href} locale={locale} className="link-underline font-semibold">
              {block.link.label}
            </SmartLink>
          ) : null
        }
      />
      <div className="grid gap-5 md:grid-cols-3">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} locale={locale} minutesLabel={ui.common.minutesRead} draftLabel={ui.common.draftBadge} />
        ))}
      </div>
    </Section>
  )
}

export async function ArticlesIndex({ block, locale }: BlockProps<ArticlesIndexBlock>) {
  const audience = block.audience === 'public' || block.audience === 'technicians' ? block.audience : undefined
  const [articles, ui] = await Promise.all([getArticles(locale, { audience }), getUi(locale)])
  return (
    <Section>
      {articles.length === 0 ? (
        <p className="text-ink-2">{ui.articles.empty}</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.id} article={a} locale={locale} minutesLabel={ui.common.minutesRead} draftLabel={ui.common.draftBadge} />
          ))}
        </div>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function Cta({ block, locale }: BlockProps<CtaBlock>) {
  return (
    <section className="relative overflow-hidden bg-navy text-white" data-no-print>
      {block.pattern !== 'none' && <div aria-hidden="true" className={`${block.pattern === 'navy' ? 'pattern-navy' : 'pattern-teal'} h-3`} />}
      <div className="container-ff flex flex-col gap-6 py-14 md:flex-row md:items-center md:justify-between md:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-4xl">{block.heading}</h2>
          {block.body && <p className="mt-3 text-white/75">{block.body}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          {hasLink(block.primary) && (
            <SmartLink href={block.primary.href} locale={locale} className="btn btn-accent">
              {block.primary.label}
            </SmartLink>
          )}
          {hasLink(block.secondary) && (
            <SmartLink href={block.secondary.href} locale={locale} className="btn btn-ghost-light">
              {block.secondary.label}
            </SmartLink>
          )}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

export function RichTextSection({ block }: BlockProps<RichTextBlock>) {
  return (
    <Section className="!py-10">
      <div className={block.width === 'wide' ? '' : 'max-w-3xl'}>
        <RichText data={block.content} />
      </div>
    </Section>
  )
}

export function Cards({ block, locale }: BlockProps<CardsBlock>) {
  const cols = block.columns === '1' ? '' : block.columns === '2' ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} />
      <div className={`grid gap-5 ${cols}`}>
        {(block.items ?? []).map((c, i) => (
          <div key={c.id ?? i} className="card p-6">
            {c.icon && (
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-card bg-surface">
                <BrandIcon name={c.icon} size={24} />
              </span>
            )}
            <h3 className="text-xl">{c.title}</h3>
            {c.body && <p className="mt-2 whitespace-pre-line text-ink-2">{c.body}</p>}
            {hasLink(c.link) && (
              <SmartLink href={c.link.href} locale={locale} className="link-underline mt-4 inline-block font-semibold">
                {c.link.label}
              </SmartLink>
            )}
          </div>
        ))}
      </div>
    </Section>
  )
}

export function Timeline({ block }: BlockProps<TimelineBlock>) {
  return (
    <Section tone="surface">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <ol className="relative space-y-8 border-s-2 border-teal ps-8">
        {(block.items ?? []).map((m, i) => (
          <li key={m.id ?? i} className="relative">
            <span aria-hidden="true" className="absolute -start-[41px] top-1.5 h-4 w-4 rounded-full border-4 border-bg bg-teal" />
            <p className="num text-xl font-semibold">{m.label}</p>
            <p className="mt-1 text-ink-2">{m.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}

export function Checklist({ block }: BlockProps<ChecklistBlock>) {
  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} />
      <ol className="grid gap-3 md:grid-cols-2">
        {(block.items ?? []).map((item, i) => (
          <li key={item.id ?? i} className="card flex items-start gap-4 p-4">
            <span className="num grid h-8 w-8 shrink-0 place-items-center rounded-full bg-teal font-semibold text-navy">{i + 1}</span>
            <span className="pt-0.5">{item.text}</span>
          </li>
        ))}
      </ol>
      {block.note && <p className="mt-6 rounded-card border-s-4 border-teal bg-teal-soft p-4 font-semibold">{block.note}</p>}
    </Section>
  )
}

export function Definitions({ block }: BlockProps<DefinitionsBlock>) {
  return (
    <Section tone="surface">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <dl className="grid gap-4 md:grid-cols-2">
        {(block.items ?? []).map((d, i) => (
          <div key={d.id ?? i} className="rounded-card bg-bg p-5">
            <dt className="font-semibold">{d.term}</dt>
            <dd className="mt-1 text-ink-2">{d.description}</dd>
          </div>
        ))}
      </dl>
      {block.note && <p className="mt-6 font-semibold">{block.note}</p>}
    </Section>
  )
}

export async function Documents({ block, locale }: BlockProps<DocumentsBlock>) {
  const ui = await getUi(locale)
  const images = (block.images ?? []).filter((m) => typeof m === 'object')
  const docs = (block.documents ?? []).filter((d) => typeof d === 'object')
  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} />
      {images.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-8">
          {images.map((m) => (
            <div key={typeof m === 'object' ? m.id : m} className="card p-6">
              <CmsImage media={m} sizes="320px" className="h-24 w-auto object-contain" />
            </div>
          ))}
        </div>
      )}
      {docs.length > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2">
          {docs.map((d) =>
            typeof d === 'object' && d.url ? (
              <li key={d.id}>
                <a href={d.url} target="_blank" rel="noopener" className="card flex items-center gap-4 p-4 hover:border-teal">
                  <BrandIcon name="datasheet" size={24} />
                  <span className="flex-1 font-semibold">{d.title}</span>
                  <span className="text-sm text-ink-2">{ui.products.download} PDF</span>
                </a>
              </li>
            ) : null,
          )}
        </ul>
      ) : (
        block.emptyText && <p className="text-ink-2">{block.emptyText}</p>
      )}
    </Section>
  )
}

export async function MediaSection({ block, locale }: BlockProps<MediaBlock>) {
  const ui = await getUi(locale)
  return (
    <Section className="!py-8">
      <figure>
        {block.image && typeof block.image === 'object' ? (
          <CmsImage media={block.image} sizes="(min-width: 1200px) 1200px, 100vw" className="w-full rounded-panel" />
        ) : (
          <div className="grid aspect-[21/9] place-items-center rounded-panel border border-dashed border-line bg-surface text-ink-2">{ui.common.imagePending}</div>
        )}
        {block.caption && <figcaption className="mt-2 text-sm text-ink-2">{block.caption}</figcaption>}
      </figure>
    </Section>
  )
}
