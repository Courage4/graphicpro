import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { finishingOptions, printMaterials } from '@/lib/db/schema'
import { eq, sql } from 'drizzle-orm'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ materialId: string }> }
) {
  try {
    const { materialId } = await params

    // First get the material to find businessId
    const material = await db
      .select()
      .from(printMaterials)
      .where(eq(printMaterials.id, materialId))
      .then((rows) => rows[0])

    if (!material) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      )
    }

    // Get finishing options for this business that apply to this material
    const finishings = await db
      .select()
      .from(finishingOptions)
      .where(eq(finishingOptions.businessId, material.businessId))

    // Filter by applicableTo if it exists, or return all
    const applicableFinishings = finishings.filter((finishing) => {
      if (!finishing.applicableTo) return true
      const applicableTo = finishing.applicableTo as string[]
      return applicableTo.includes(materialId)
    })

    // Map to match expected interface
    const result = applicableFinishings.map((f) => ({
      id: f.id,
      name: f.name,
      description: f.description,
      price: f.pricePerUnit, // Map pricePerUnit to price for frontend
    }))

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error fetching finishings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch finishings' },
      { status: 500 }
    )
  }
}
