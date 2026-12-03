import QRCode from 'qrcode'

import { QuoteWizard } from '@/components/forms/QuoteWizard'
import { PartnerSignupForm } from '@/components/loyalty/PartnerSignupForm'
import { LoyaltyProgramSection } from '@/components/loyalty/ProgramSection'
import { getPartnerTypes, getProgram } from '@/infrastructure/loyalty/queries'
import { PrintButton } from '@/components/ui/client'
import { JsonLd, Section, SectionHeading, SmartLink } from '@/components/ui/primitives'
import { telHref, whatsappHref } from '@/domain/phone'
import { localizeHref, type Locale } from '@/i18n/config'
import { getFamilies, getLocations, getSettings, getSurfaces, getUi } from '@/infrastructure/content/queries'
import { siteUrl } from '@/infrastructure/content/seo'
import type {
  CalculatorBlock,
  ContactDetailsBlock,
  LocationsDirectoryBlock,
  NetworkMapBlock,
  Page,
  QuoteFormBlock,
  SurfaceFinderBlock,
  LoyaltyProgramBlock,
  TechnicianFormBlock,
} from '@/payload-types'

import {
  ArticlesIndex,
  Cards,
  Checklist,
  Cta,
  Definitions,
  Documents,
  FamiliesList,
  Feature,
  Hero,
  LatestArticles,
  MediaSection,
  RichTextSection,
  Stats,
  Steps,
  Timeline,
  type BlockProps,
} from './content-blocks'
import { Calculator, LocationsDirectory, NetworkMap, SurfaceFinder } from './interactive'
import { toFamilyView, toLocationView, toSurfaceView } from './views'

/* Server wrappers that load data for the interactive (client) blocks. */

async function SurfaceFinderSection({ block, locale }: BlockProps<SurfaceFinderBlock>) {
  const [surfaces, families] = await Promise.all([getSurfaces(locale), getFamilies(locale)])
  return (
    <Section tone="surface" id={block.anchor || undefined} className="scroll-mt-20">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <SurfaceFinder surfaces={surfaces.map(toSurfaceView)} families={families.map(toFamilyView)} />
    </Section>
  )
}

function CalculatorSection({ block }: BlockProps<CalculatorBlock>) {
  return (
    <Section id="calculator" className="scroll-mt-20">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <Calculator />
    </Section>
  )
}

async function NetworkSection({ block, locale }: BlockProps<NetworkMapBlock>) {
  const locations = await getLocations(locale)
  return (
    <Section>
      <SectionHeading heading={block.heading} intro={block.intro} />
      <NetworkMap
        locations={locations.map(toLocationView)}
        link={block.link?.label && block.link?.href ? { label: block.link.label, href: block.link.href } : null}
      />
    </Section>
  )
}

async function DirectorySection({ block, locale }: BlockProps<LocationsDirectoryBlock>) {
  const [locations, settings] = await Promise.all([getLocations(locale), getSettings(locale)])
  const type = settings.seo?.businessType ?? 'HomeAndConstructionBusiness'
  const jsonLd = locations
    .filter((l) => l.type !== 'upcoming')
    .map((l) => ({
      '@context': 'https://schema.org',
      '@type': type,
      '@id': `${siteUrl()}${localizeHref('/branches', locale)}#${l.slug}`,
      name: l.name,
      parentOrganization: { '@id': `${siteUrl()}/#organization` },
      address: { '@type': 'PostalAddress', streetAddress: l.address || undefined, addressLocality: l.city, addressCountry: 'YE' },
      telephone: l.phones?.[0]?.number,
      geo: l.geo?.lat != null && l.geo?.lng != null ? { '@type': 'GeoCoordinates', latitude: l.geo.lat, longitude: l.geo.lng } : undefined,
    }))
  return (
    <Section className="!pt-8">
      <LocationsDirectory locations={locations.map(toLocationView)} showFilters={block.showFilters !== false} showNearest={block.showNearest !== false} />
      <JsonLd data={jsonLd} />
    </Section>
  )
}

async function QuoteFormSection({ block, locale }: BlockProps<QuoteFormBlock>) {
  const [families, locations] = await Promise.all([getFamilies(locale), getLocations(locale)])
  const cities = Array.from(new Set(locations.filter((l) => l.type !== 'upcoming').map((l) => l.city)))
  return (
    <Section className="!pt-8">
      <div className="mx-auto max-w-4xl">
        <QuoteWizard families={families.map(toFamilyView)} projectTypes={(block.projectTypes ?? []).map((p) => p.label)} cities={cities} />
      </div>
    </Section>
  )
}

async function TechnicianFormSection({ block, locale }: BlockProps<TechnicianFormBlock>) {
  const [locations, program, configuredTypes, ui] = await Promise.all([getLocations(locale), getProgram(locale), getPartnerTypes(locale), getUi(locale)])
  const fallbackTypes = (['painter', 'contractor', 'engineering_office'] as const).map((key) => ({ key, name: ui.partner[`type_${key}`], description: '' }))
  const types = configuredTypes.length ? configuredTypes.filter((t) => t.enabled) : fallbackTypes
  const serving = locations.filter((l) => l.type !== 'upcoming')
  const cities = Array.from(new Set(serving.map((l) => l.city)))
  return (
    <Section tone="surface" id="register" className="scroll-mt-20">
      <SectionHeading heading={block.heading} intro={block.intro} />
      <div className="card mx-auto max-w-4xl p-5 md:p-8">
        <PartnerSignupForm
          types={types}
          specialties={(block.specialties ?? []).map((s) => s.label)}
          cities={cities}
          branches={serving.map((l) => ({ id: l.id, label: `${l.city} — ${l.name}` }))}
          privacyNote={block.privacyNote}
          disclaimer={block.disclaimer}
          showLoginLink={program.visible}
        />
      </div>
    </Section>
  )
}

function LoyaltyProgram({ block, locale, first }: BlockProps<LoyaltyProgramBlock>) {
  return <LoyaltyProgramSection block={block} locale={locale} first={first} />
}

async function ContactDetailsSection({ block, locale }: BlockProps<ContactDetailsBlock>) {
  const [settings, ui, locations] = await Promise.all([getSettings(locale), getUi(locale), getLocations(locale)])
  const hq = locations.find((l) => l.type === 'hq')
  const qr = block.showQr
    ? await QRCode.toString(`${siteUrl()}${localizeHref('/', locale)}`, { type: 'svg', margin: 1, color: { dark: '#121328', light: '#ffffff' } })
    : null
  const phone = settings.phone || hq?.phones?.[0]?.number
  return (
    <Section className="!pt-8">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="card p-6 md:p-8">
          {block.heading && <h2 className="text-2xl">{block.heading}</h2>}
          <dl className="mt-6 space-y-5">
            {(hq?.address || settings.address) && (
              <div>
                <dt className="text-sm text-ink-2">{ui.common.address}</dt>
                <dd className="text-lg font-semibold">{hq?.address || settings.address}</dd>
              </div>
            )}
            <div>
              <dt className="text-sm text-ink-2">{ui.common.phone}</dt>
              <dd className="text-lg font-semibold">
                {phone ? (
                  <a href={telHref(phone) ?? undefined} className="num hover:text-teal" dir="ltr">
                    {phone}
                  </a>
                ) : (
                  <span className="text-ink-2">{ui.locations.phonePending}</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-2">{ui.common.email}</dt>
              <dd className="text-lg font-semibold">
                {settings.email ? <a href={`mailto:${settings.email}`} className="hover:text-teal">{settings.email}</a> : <span className="text-ink-2">{ui.common.underUpdate}</span>}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-ink-2">{ui.common.hours}</dt>
              <dd className="text-lg font-semibold">{settings.hours || <span className="text-ink-2">{ui.common.underUpdate}</span>}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={whatsappHref(settings.whatsapp, settings.whatsappMessage ?? undefined)} target="_blank" rel="noopener noreferrer" className="btn btn-accent">
              {ui.common.whatsapp}
            </a>
            <SmartLink href={settings.quotePath || '/quote'} locale={locale} className="btn btn-primary">
              {ui.common.quoteCta}
            </SmartLink>
          </div>
          {block.quoteNote && <p className="mt-4 text-sm text-ink-2">{block.quoteNote}</p>}
        </div>
        {qr && (
          <div className="panel flex flex-col items-center p-6 text-center">
            {block.qrTitle && <h2 className="text-lg">{block.qrTitle}</h2>}
            {block.qrText && <p className="mt-1 text-sm text-ink-2">{block.qrText}</p>}
            <div className="mt-4 w-48 rounded-card bg-white p-3" role="img" aria-label="QR" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="num mt-3 text-sm text-ink-2" dir="ltr">{siteUrl().replace(/^https?:\/\//, '')}</p>
          </div>
        )}
      </div>
      {block.showPrintableList && (
        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl">{block.printableTitle}</h2>
            <PrintButton />
          </div>
          <div className="overflow-x-auto rounded-panel border border-line">
            <table className="w-full text-start text-sm">
              <tbody className="divide-y divide-line">
                {locations
                  .filter((l) => l.type !== 'upcoming')
                  .map((l) => (
                    <tr key={l.id}>
                      <th scope="row" className="whitespace-nowrap p-3 text-start font-semibold">{l.city}</th>
                      <td className="p-3">{l.name}</td>
                      <td className="p-3 text-ink-2">{l.address || ui.common.underUpdate}</td>
                      <td className="num p-3" dir="ltr">{l.phones?.[0]?.number ?? ''}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Section>
  )
}

/* ------------------------------------------------------------------ */

type LayoutBlock = NonNullable<Page['layout']>[number]

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const registry: Record<LayoutBlock['blockType'], (p: BlockProps<any>) => unknown> = {
  hero: Hero,
  stats: Stats,
  familiesList: FamiliesList,
  surfaceFinder: SurfaceFinderSection,
  calculator: CalculatorSection,
  networkMap: NetworkSection,
  locationsDirectory: DirectorySection,
  steps: Steps,
  feature: Feature,
  latestArticles: LatestArticles,
  articlesIndex: ArticlesIndex,
  cta: Cta,
  richText: RichTextSection,
  cards: Cards,
  timeline: Timeline,
  checklist: Checklist,
  definitions: Definitions,
  documents: Documents,
  media: MediaSection,
  quoteForm: QuoteFormSection,
  technicianForm: TechnicianFormSection,
  loyaltyProgram: LoyaltyProgram,
  contactDetails: ContactDetailsSection,
}

export function RenderBlocks({ blocks, locale, firstIsHeading = false }: { blocks: Page['layout']; locale: Locale; firstIsHeading?: boolean }) {
  if (!blocks?.length) return null
  return (
    <>
      {blocks.map((block, i) => {
        const Component = registry[block.blockType] as (p: BlockProps<typeof block>) => React.ReactNode
        if (!Component) return null
        return <Component key={block.id ?? i} block={block} locale={locale} first={firstIsHeading && i === 0} />
      })}
    </>
  )
}
