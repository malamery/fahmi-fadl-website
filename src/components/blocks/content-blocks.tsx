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
  const Heading = first ? 'h1' : 'h2'
  const hasImage = Boolean(block.image && typeof block.image === 'object')
  const pattern = block.pattern ?? 'navy'
  return (
    <section data-hero className="hero-stage pb-24 pt-14 md:pb-36 md:pt-24">
      <div className="container-ff grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          {block.eyebrow && (
            <p className="rise glass mb-6 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-sm text-white/90">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-teal shadow-[0_0_0_4px_rgb(4_181_152/0.25)]" />
              {block.eyebrow}
            </p>
          )}
          <Heading className="rise-2 max-w-3xl text-[clamp(2.5rem,7.5vw,5rem)] font-bold leading-[1.08] tracking-tight">{block.title}</Heading>
          {block.subtitle && <p className="rise-3 mt-6 max-w-xl text-lg leading-relaxed text-white/75 md:text-xl">{block.subtitle}</p>}
          <div className="rise-3 mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {hasLink(block.primaryCta) && (
              <SmartLink href={block.primaryCta.href} locale={locale} className="btn btn-accent min-h-[52px] px-7 text-base">
                {block.primaryCta.label}
              </SmartLink>
            )}
            {hasLink(block.secondaryCta) && (
              <SmartLink href={block.secondaryCta.href} locale={locale} className="btn btn-ghost-light min-h-[52px] px-7 text-base">
                {block.secondaryCta.label}
              </SmartLink>
            )}
          </div>
        </div>
        {hasImage ? (
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-black/40 ring-1 ring-white/15 lg:block">
            <CmsImage media={block.image as never} fill priority={first} sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        ) : pattern !== 'none' ? (
          <div aria-hidden="true" className="relative hidden lg:block">
            <div className={`${pattern === 'teal' ? 'pattern-teal' : 'pattern-navy'} aspect-[4/5] rounded-[2rem] shadow-2xl shadow-black/40 ring-1 ring-white/15`} />
          </div>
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
    <section data-stats className="pb-6 md:pb-10">
      <dl className="container-ff grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
        {(block.items ?? []).map((item, i) => (
          <div key={item.id ?? i} className="card flex flex-col items-center justify-center px-3 py-6 text-center md:py-9">
            <dd className="num order-1 text-[clamp(2rem,5vw,3.25rem)] font-semibold leading-none tracking-tight text-ink">{valueOf(item.metric, item.value)}</dd>
            <dt className="order-2 mt-2 text-sm text-ink-2 md:text-base">{item.label}</dt>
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

  const cards = block.variant === 'cards'
  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} action={action} />
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {families.map((f, i) => (
          <li key={f.id} className="card card-lift group relative flex flex-row items-center gap-4 p-4 sm:flex-col sm:items-start sm:gap-0 sm:p-6">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-teal-soft transition-transform duration-300 group-hover:scale-105 sm:mb-5 sm:h-16 sm:w-16">
              <BrandIcon name={f.icon} size={30} />
            </span>
            <div className="min-w-0 flex-1 sm:w-full">
              <Link href={h(`/products/${f.slug}`)} className="text-lg font-semibold after:absolute after:inset-0 group-hover:text-teal-ink">
                <h3>{f.name}</h3>
              </Link>
              {f.summary && <p className="mt-1 line-clamp-2 text-sm text-ink-2">{f.summary}</p>}
              {cards && (
                <div className="relative z-10 mt-4 hidden sm:block">
                  <AddToOrderButton item={{ key: `f${f.id}`, label: f.name, familyId: f.id, href: `/products/${f.slug}` }} className="btn btn-outline w-full text-sm" />
                </div>
              )}
            </div>
            <span className="num absolute end-4 top-4 hidden text-xs text-ink-2 sm:block">{String(i + 1).padStart(2, '0')}</span>
            <ChevronIcon className="text-ink-2 sm:hidden" />
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function Steps({ block }: BlockProps<StepsBlock>) {
  const items = block.items ?? []
  return (
    <Section tone="surface">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <ol className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
        {items.map((s, i) => (
          <li key={s.id ?? i} className="card relative p-6">
            <span className="num mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-navy text-lg font-semibold text-teal">{i + 1}</span>
            <h3 className="text-lg">{s.title}</h3>
            {s.body && <p className="mt-2 text-ink-2">{s.body}</p>}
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
      <div className="hero-stage grid items-center gap-10 rounded-[2rem] md:grid-cols-[1.3fr_1fr]">
        <div className="p-7 md:p-14">
          <span className="accent-bar mb-5" />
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
        <div aria-hidden="true" className="pattern-navy m-4 hidden h-[calc(100%-2rem)] min-h-72 rounded-3xl opacity-90 ring-1 ring-white/10 md:block" />
      </div>
    </Section>
  )
}

/* ------------------------------------------------------------------ */

export function ArticleCard({ article, locale, minutesLabel, draftLabel }: { article: Article; locale: Locale; minutesLabel: string; draftLabel: string }) {
  return (
    <article className="card card-lift group relative flex h-full flex-col overflow-hidden">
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
    <section className="py-10 md:py-16" data-no-print>
      <div className="container-ff">
        <div className="hero-stage rounded-[2rem] px-6 py-14 text-center md:px-16 md:py-20">
          <h2 className="mx-auto max-w-3xl text-[clamp(1.9rem,5vw,3.25rem)] leading-[1.15]">{block.heading}</h2>
          {block.body && <p className="mx-auto mt-4 max-w-xl text-base text-white/75 md:text-lg">{block.body}</p>}
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            {hasLink(block.primary) && (
              <SmartLink href={block.primary.href} locale={locale} className="btn btn-accent min-h-[52px] px-8 text-base">
                {block.primary.label}
              </SmartLink>
            )}
            {hasLink(block.secondary) && (
              <SmartLink href={block.secondary.href} locale={locale} className="btn btn-ghost-light min-h-[52px] px-8 text-base">
                {block.secondary.label}
              </SmartLink>
            )}
          </div>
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
