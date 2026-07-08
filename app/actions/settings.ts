'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCurrentBusinessContext } from './business'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getBusinessSettings(businessId: string) {
  await getCurrentBusinessContext(businessId)

  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))

  if (settings.length === 0) {
    // Create default settings if none exist
    const settingsId = Math.random().toString(36).substring(7)
    await db.insert(businessSettings).values({
      id: settingsId,
      businessId,
    })

    return db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0])
  }

  return settings[0]
}

export async function updateBusinessSettings(
  businessId: string,
  data: Partial<typeof businessSettings.$inferInsert>
) {
  const { role } = await getCurrentBusinessContext(businessId)

  if (role !== 'owner' && role !== 'admin') {
    throw new Error('Insufficient permissions')
  }

  // Check if settings exist
  const existing = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))

  if (existing.length === 0) {
    // Create new settings
    const settingsId = Math.random().toString(36).substring(7)
    await db.insert(businessSettings).values({
      id: settingsId,
      businessId,
      ...data,
    })
  } else {
    // Update existing settings
    await db
      .update(businessSettings)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(businessSettings.businessId, businessId))
  }

  revalidatePath(`/dashboard/${businessId}/settings`)
}

export async function updatePricingSettings(
  businessId: string,
  data: {
    taxRate?: string
    taxName?: string
    expressFeePct?: string
    deliveryFeeFixed?: string
    freeDeliveryThreshold?: string
  }
) {
  await updateBusinessSettings(businessId, data)
}

export async function updateNotificationSettings(
  businessId: string,
  data: {
    whatsappNumber?: string
    smsEnabled?: boolean
    emailEnabled?: boolean
    whatsappEnabled?: boolean
  }
) {
  await updateBusinessSettings(businessId, data)
}

export async function updateBrandingSettings(
  businessId: string,
  data: {
    brandColors?: Record<string, string>
    logoUrl?: string
  }
) {
  await updateBusinessSettings(businessId, data)
}

export async function updateWorkingHours(
  businessId: string,
  data: {
    workingDays?: string[]
    workingHoursStart?: string
    workingHoursEnd?: string
  }
) {
  await updateBusinessSettings(businessId, data)
}

export async function updateCheckoutSettings(
  businessId: string,
  data: {
    allowGuestCheckout?: boolean
    requireApproval?: boolean
    termsUrl?: string
    privacyUrl?: string
  }
) {
  await updateBusinessSettings(businessId, data)
}
