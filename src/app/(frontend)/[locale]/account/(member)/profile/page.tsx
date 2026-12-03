import type { Metadata } from 'next'

import { PasswordForm, ProfileForm } from '@/components/loyalty/account-client'
import type { Locale } from '@/i18n/config'
import { getUi } from '@/infrastructure/content/queries'
import { getServingOptions, getSignupSpecialties } from '@/infrastructure/loyalty/queries'

import { requirePartner } from '../guard'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function ProfilePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const { partner } = await requirePartner(locale)
  const [ui, branches, specialties] = await Promise.all([getUi(locale), getServingOptions(locale), getSignupSpecialties(locale)])
  const branchId = typeof partner.branch === 'object' ? partner.branch?.id : partner.branch
  return (
    <div className="grid gap-6">
      <section className="card p-6">
        <h2 className="text-xl">{ui.account.profile_title}</h2>
        <p className="num mt-1 text-sm text-ink-2" dir="ltr">
          {partner.phone}
        </p>
        <div className="mt-5">
          <ProfileForm
            initial={{
              name: partner.name,
              city: partner.city,
              branchId: branchId ? String(branchId) : '',
              specialties: partner.specialties ?? [],
              experienceYears: partner.experienceYears != null ? String(partner.experienceYears) : '',
              email: partner.email ?? '',
              business: partner.partnerType === 'contractor' || partner.partnerType === 'engineering_office',
              companyName: partner.companyName ?? '',
              registryNumber: partner.registryNumber ?? '',
              position: partner.position ?? '',
              teamSize: partner.teamSize ? String(partner.teamSize) : '',
              serviceAreas: (partner.serviceAreas ?? []).join('، '),
              companyWebsite: partner.companyWebsite ?? '',
              about: partner.about ?? '',
            }}
            specialties={specialties}
            branches={branches}
          />
        </div>
      </section>
      <section className="card p-6">
        <h2 className="text-xl">{ui.account.password_title}</h2>
        <div className="mt-5">
          <PasswordForm />
        </div>
      </section>
    </div>
  )
}
