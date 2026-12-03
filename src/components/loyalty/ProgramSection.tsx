import { CmsImage } from '@/components/ui/CmsImage'
import { RichText } from '@/components/ui/RichText'
import { BrandIcon, Section, SectionHeading } from '@/components/ui/primitives'
import { interpolate } from '@/domain/numbers'
import { localizeHref, type Locale } from '@/i18n/config'
import { getUi } from '@/infrastructure/content/queries'
import { getPartnerTypes, getProgram, getRewards } from '@/infrastructure/loyalty/queries'
import type { LoyaltyProgramBlock } from '@/payload-types'

export const TIER_STYLES: Record<string, string> = {
  bronze: 'from-[#8a5a32] to-[#c08a5b] text-white',
  silver: 'from-[#7d8794] to-[#c5ccd4] text-navy',
  gold: 'from-[#a8801f] to-[#e7c45a] text-navy',
  teal: 'from-teal to-[#7de3c9] text-navy',
  navy: 'from-navy to-[#2b2e5a] text-white',
}

const fmt = (n: number, locale: Locale) => new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en').format(n)

/** Public program page: how it works, how points are earned, tiers, rewards, FAQ, terms. */
export async function LoyaltyProgramSection({ block, locale, first }: { block: LoyaltyProgramBlock; locale: Locale; first?: boolean }) {
  const [program, ui] = await Promise.all([getProgram(locale), getUi(locale)])
  const show = new Set(block.show ?? [])
  const Heading = first ? 'h1' : 'h2'
  if (!program.visible) {
    // Before launch only the name and a "register now" note show; rules, tiers and rewards stay private.
    if (!show.has('intro')) return null
    return (
      <section className="pattern-navy-soft overflow-hidden py-14 text-white md:py-20">
        <div className="container-ff">
          <span className="accent-bar mb-4" aria-hidden="true" />
          <Heading className="text-3xl md:text-5xl">{program.programName}</Heading>
          {program.tagline && <p className="mt-3 text-xl text-teal">{program.tagline}</p>}
          <p className="mt-5 max-w-prose text-lg leading-8 text-white/85">{ui.loyalty.prelaunch_note}</p>
          <a href="#register" className="btn btn-accent mt-8">
            {ui.loyalty.join}
          </a>
        </div>
      </section>
    )
  }
  const [rewards, types] = await Promise.all([show.has('rewards') ? getRewards(locale) : [], getPartnerTypes(locale)])
  const rules = program.rules
  const t = ui.loyalty

  const earnLines = [
    rules?.unitSize && rules.pointsPerUnit
      ? interpolate(rules.basis === 'litres' ? t.earn_litres : t.earn_amount, {
          points: fmt(rules.pointsPerUnit, locale),
          unit: fmt(rules.unitSize, locale),
          currency: rules.currencyLabel ?? '',
        })
      : null,
    rules?.signupBonus ? interpolate(t.welcome_bonus, { points: fmt(rules.signupBonus, locale) }) : null,
    rules?.referralBonus ? interpolate(t.referral_bonus, { points: fmt(rules.referralBonus, locale) }) : null,
    rules?.customerReferral?.enabled
      ? rules.customerReferral.mode === 'fixed'
        ? rules.customerReferral.fixedPoints
          ? interpolate(ui.partner.referral_fixed, { points: fmt(rules.customerReferral.fixedPoints, locale) })
          : null
        : rules.customerReferral.percent
          ? interpolate(ui.partner.referral_percent, { percent: rules.customerReferral.percent })
          : null
      : null,
  ].filter(Boolean) as string[]

  return (
    <>
      {program.preview && (
        <div className="bg-accent/15 py-2 text-center text-sm font-semibold" role="note">
          {t.preview_note}
        </div>
      )}

      {(show.has('intro') || show.has('earning')) && (
        <section className="pattern-navy-soft overflow-hidden py-14 text-white md:py-20">
          <div className="container-ff relative grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
            <div>
              <span className="accent-bar mb-4" aria-hidden="true" />
              <Heading className="text-3xl md:text-5xl">{program.programName}</Heading>
              {program.tagline && <p className="mt-3 text-xl text-teal">{program.tagline}</p>}
              {show.has('intro') && program.intro && <p className="mt-5 max-w-prose text-lg leading-8 text-white/85">{program.intro}</p>}
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#register" className="btn btn-accent">
                  {t.join}
                </a>
                <a href={localizeHref('/account/login', locale)} className="btn btn-ghost-light">
                  {t.nav_login}
                </a>
              </div>
            </div>
            {show.has('earning') && earnLines.length > 0 && (
              <ul className="grid gap-3">
                {earnLines.map((line) => (
                  <li key={line} className="flex items-center gap-3 rounded-card border border-white/15 bg-white/5 p-4 backdrop-blur">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal font-bold text-navy" aria-hidden="true">
                      +
                    </span>
                    <span className="font-semibold">{line}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {show.has('types') && types.filter((ty) => ty.enabled).length > 1 && (
        <Section tone="surface">
          <SectionHeading heading={ui.partner.types_title} />
          <div className="grid gap-5 md:grid-cols-3">
            {types
              .filter((ty) => ty.enabled)
              .map((ty) => (
                <article key={ty.key} className="card flex flex-col p-6">
                  <BrandIcon name={ty.key === 'painter' ? 'interior' : ty.key === 'contractor' ? 'supply' : 'datasheet'} size={40} />
                  <h3 className="mt-4 text-xl">{ty.name}</h3>
                  {ty.description && <p className="mt-1 text-ink-2">{ty.description}</p>}
                  {ty.benefits.length > 0 && (
                    <ul className="mt-4 grid gap-2">
                      {ty.benefits.map((b) => (
                        <li key={b} className="flex gap-2">
                          <span className="text-teal" aria-hidden="true">✓</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
          </div>
        </Section>
      )}

      {show.has('steps') && (program.steps?.length ?? 0) > 0 && (
        <Section>
          <ol className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {program.steps!.map((s, i) => (
              <li key={s.id ?? i} className="card relative p-6">
                <span className="num absolute end-5 top-5 text-4xl font-semibold text-line" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                {s.icon && <BrandIcon name={s.icon} size={36} />}
                <h3 className="mt-4 text-lg">{s.title}</h3>
                {s.text && <p className="mt-2 text-ink-2">{s.text}</p>}
              </li>
            ))}
          </ol>
        </Section>
      )}

      {show.has('tiers') && program.tierList.length > 0 && (
        <Section tone="surface">
          <SectionHeading heading={t.tiers_title} />
          <div className={`grid gap-5 ${program.tierList.length >= 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            {program.tierList.map((tier) => (
              <article key={tier.key} className="card overflow-hidden">
                <div className={`bg-gradient-to-br p-6 ${TIER_STYLES[tier.color] ?? TIER_STYLES.teal}`}>
                  <h3 className="text-2xl">{tier.name}</h3>
                  <p className="num mt-1 opacity-90">{interpolate(t.tier_from, { points: fmt(tier.minPoints, locale) })}</p>
                </div>
                <ul className="grid gap-2 p-6">
                  {tier.multiplier > 1 && (
                    <li className="flex gap-2 font-semibold">
                      <span className="text-teal" aria-hidden="true">✓</span>
                      {interpolate(t.tier_multiplier, { m: tier.multiplier })}
                    </li>
                  )}
                  {tier.perks.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="text-teal" aria-hidden="true">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </Section>
      )}

      {show.has('rewards') && rewards.length > 0 && (
        <Section>
          <SectionHeading heading={t.rewards_title} />
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rewards.map((r) => (
              <li key={r.id} className="card flex flex-col overflow-hidden">
                <div className="aspect-[4/3] bg-surface">
                  {typeof r.image === 'object' && r.image ? (
                    <CmsImage media={r.image} sizes="(min-width:1024px) 25vw, 50vw" className="h-full w-full object-cover" />
                  ) : (
                    <div className="pattern-teal h-full w-full opacity-60" aria-hidden="true" />
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg">{r.name}</h3>
                  {r.description && <p className="mt-1 flex-1 text-sm text-ink-2">{r.description}</p>}
                  <p className="num mt-4 text-xl font-semibold text-ink">
                    {fmt(r.pointsCost, locale)} <span className="text-sm text-ink-2">{t.points_short}</span>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {show.has('faq') && (program.faq?.length ?? 0) > 0 && (
        <Section tone="surface">
          <SectionHeading heading={t.faq_title} />
          <div className="mx-auto grid max-w-3xl gap-3">
            {program.faq!.map((f, i) => (
              <details key={f.id ?? i} className="card group p-5">
                <summary className="cursor-pointer list-none font-semibold marker:hidden">
                  <span className="flex items-center justify-between gap-4">
                    {f.question}
                    <span className="text-teal transition-transform group-open:rotate-45" aria-hidden="true">
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 text-ink-2">{f.answer}</p>
              </details>
            ))}
          </div>
        </Section>
      )}

      {show.has('terms') && program.terms && (
        <Section>
          <details className="mx-auto max-w-3xl">
            <summary className="cursor-pointer text-lg font-semibold">{t.terms_title}</summary>
            <RichText data={program.terms} className="mt-4" />
          </details>
        </Section>
      )}
    </>
  )
}
