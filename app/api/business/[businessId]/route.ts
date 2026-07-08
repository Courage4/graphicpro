import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { businesses, businessSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  try {
    const { businessId } = await params

    // Get business
    const business = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, businessId))
      .then((rows) => rows[0])

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      )
    }

    // Get business settings
    const settings = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0])

    return NextResponse.json({
      business,
      settings,
    })
  } catch (error) {
    console.error('Error fetching business:', error)
    return NextResponse.json(
      { error: 'Failed to fetch business' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ businessId: string }> }
) {
  try {
    const { businessId } = await params
    const body = await req.json()

    const {
      name,
      email,
      phone,
      website,
      description,
      logoUrl,
      country,
      state,
      city,
      postalCode,
      street,
    } = body

    // Update business
    const [updatedBusiness] = await db
      .update(businesses)
      .set({
        name,
        email,
        phone,
        website,
        description,
        logoUrl,
        country,
        state,
        city,
        postalCode,
        street,
        updatedAt: new Date(),
      })
      .where(eq(businesses.id, businessId))
      .returning()

    return NextResponse.json(updatedBusiness)
  } catch (error) {
    console.error('Error updating business:', error)
    return NextResponse.json(
      { error: 'Failed to update business' },
      { status: 500 }
    )
  }
}
