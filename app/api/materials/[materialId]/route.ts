import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ materialId: string }> }
) {
  try {
    const { materialId } = await params
    const material = await db
      .select()
      .from(printMaterials)
      .where(eq(printMaterials.id, materialId))
      .then((rows) => rows[0])

    if (!material) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 })
    }
    return NextResponse.json(material)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch material' }, { status: 500 })
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ materialId: string }> }
) {
  try {
    const { materialId } = await params
    await db.delete(printMaterials).where(eq(printMaterials.id, materialId))
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete material' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ materialId: string }> }
) {
  try {
    const { materialId } = await params
    const body = await req.json()
    const [updated] = await db
      .update(printMaterials)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(printMaterials.id, materialId))
      .returning()
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update material' }, { status: 500 })
  }
}
