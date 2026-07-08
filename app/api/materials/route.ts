import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { printMaterials, materialSizes, finishingOptions } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const businessId = searchParams.get('businessId')

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      )
    }

    const materials = await db
      .select()
      .from(printMaterials)
      .where(eq(printMaterials.businessId, businessId))

    return NextResponse.json(materials)
  } catch (error) {
    console.error('Error fetching materials:', error)
    return NextResponse.json(
      { error: 'Failed to fetch materials' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      businessId,
      name,
      category,
      materialType,
      description,
      basePrice,
      designPrice,
      printPrice,
      cutPrice,
      minimumQuantity,
      maximumQuantity,
      sizes = [],
      finishings = [],
    } = body

    // Validate required fields
    if (!businessId || !name || !category || !materialType || !minimumQuantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create material
    const materialId = `mat_${nanoid(16)}`
    const [material] = await db
      .insert(printMaterials)
      .values({
        id: materialId,
        businessId,
        name,
        category,
        description: description || null,
        basePrice: (basePrice || '0').toString(),
        designPrice: designPrice ? designPrice.toString() : null,
        printPrice: printPrice ? printPrice.toString() : null,
        cutPrice: cutPrice ? cutPrice.toString() : null,
        minimumQuantity,
        maximumQuantity: maximumQuantity || null,
        specifications: materialType ? { materialType } : null,
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    // Create sizes
    if (sizes.length > 0) {
      await db.insert(materialSizes).values(
        sizes.map((size: any) => ({
          id: `size_${nanoid(16)}`,
          materialId: material.id,
          name: size.name,
          width: size.width.toString(),
          height: size.height.toString(),
          unit: size.unit || 'inches',
          priceMultiplier: size.priceMultiplier || '1.0',
          active: true,
          createdAt: new Date(),
        }))
      )
    }

    // Create finishing options
    if (finishings.length > 0) {
      await db.insert(finishingOptions).values(
        finishings.map((finishing: any) => ({
          id: `fin_${nanoid(16)}`,
          businessId: businessId,
          name: finishing.name,
          description: finishing.description || null,
          pricePerUnit: finishing.price.toString(),
          applicableTo: [material.id],
          active: true,
          createdAt: new Date(),
        }))
      )
    }

    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    console.error('Error creating material:', error)
    return NextResponse.json(
      { error: 'Failed to create material' },
      { status: 500 }
    )
  }
}
