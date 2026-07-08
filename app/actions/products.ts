'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { printMaterials } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCurrentBusinessContext } from './business'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getProducts(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(printMaterials)
    .where(eq(printMaterials.businessId, businessId))
}

export async function createProduct(
  businessId: string,
  data: {
    name: string
    category: string
    description?: string
    basePrice: string
    specifications?: Record<string, any>
    imageUrl?: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const productId = Math.random().toString(36).substring(7)

  await db.insert(printMaterials).values({
    id: productId,
    businessId,
    name: data.name,
    category: data.category,
    materialType: data.category,
    description: data.description || null,
    basePrice: data.basePrice,
    minimumQuantity: 1,
    maximumQuantity: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  revalidatePath(`/dashboard/${businessId}/products`)
}

export async function updateProduct(
  businessId: string,
  productId: string,
  data: Partial<typeof printMaterials.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(printMaterials)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(printMaterials.id, productId))

  revalidatePath(`/dashboard/${businessId}/products`)
}

export async function deleteProduct(businessId: string, productId: string) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(printMaterials)
    .where(eq(printMaterials.id, productId))

  revalidatePath(`/dashboard/${businessId}/products`)
}
