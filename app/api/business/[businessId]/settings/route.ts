import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'
import { nanoid } from 'nanoid'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const { businessId } = await params
    const body = await req.json()
    const {
      logoUrl,
      currency,
      taxRate,
      expressFeePct,
      deliveryFeeFixed,
      freeDeliveryThreshold,
    } = body

    // Check if settings exist
    const existing = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0])

    if (existing) {
      // Update existing settings
      const [updated] = await db
        .update(businessSettings)
        .set({
          logoUrl,
          currency,
          taxRate: taxRate?.toString() || '0',
          expressFeePct: expressFeePct?.toString() || '15',
          deliveryFeeFixed: deliveryFeeFixed?.toString() || '0',
          freeDeliveryThreshold: freeDeliveryThreshold ? freeDeliveryThreshold.toString() : null,
          updatedAt: new Date(),
        })
        .where(eq(businessSettings.businessId, businessId))
        .returning()

      return NextResponse.json(updated)
    } else {
      // Create new settings
      const [created] = await db
        .insert(businessSettings)
        .values({
          id: `settings_${nanoid(16)}`,
          businessId,
          logoUrl,
          currency: currency || 'GHS',
          taxRate: taxRate?.toString() || '0',
          expressFeePct: expressFeePct?.toString() || '15',
          deliveryFeeFixed: deliveryFeeFixed?.toString() || '0',
          freeDeliveryThreshold: freeDeliveryThreshold ? freeDeliveryThreshold.toString() : null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning()

      return NextResponse.json(created)
    }
  } catch (error) {
    console.error('Error updating settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
