import { getCurrentBusinessContext } from '@/app/actions/business'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import SettingsPageClient from '@/app/dashboard/[businessId]/settings/settings-client'

export default async function SettingsPage({ businessId }: { businessId: string }) {
  const { business } = await getCurrentBusinessContext(businessId)

  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0] || null)

  return (
    <SettingsPageClient
      businessId={businessId}
      initialBusiness={business}
      initialSettings={settings}
    />
  )
}
