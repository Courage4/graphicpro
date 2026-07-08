import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { materialSizes } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ materialId: string }> }
) {
  try {
    const { materialId } = await params

    const sizes = await db
      .select()
      .from(materialSizes)
      .where(eq(materialSizes.materialId, materialId))

    return NextResponse.json(sizes)
  } catch (error) {
    console.error('Error fetching sizes:', error)
    return NextResponse.json(
      { error: 'Failed to fetch sizes' },
      { status: 500 }
    )
  }
}
