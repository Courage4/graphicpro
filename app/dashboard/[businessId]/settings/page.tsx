import { getCurrentBusinessContext } from '@/app/actions/business'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import SettingsPageClient from './settings-client'

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  const { business } = await getCurrentBusinessContext(businessId)

  // Get business settings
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
