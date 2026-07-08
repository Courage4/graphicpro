'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import {
  printMaterials,
  materialSizes,
  finishingOptions,
  pricingRules,
} from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCurrentBusinessContext } from './business'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

// Print Materials
export async function getPrintMaterials(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(printMaterials)
    .where(eq(printMaterials.businessId, businessId))
}

export async function createPrintMaterial(
  businessId: string,
  data: {
    name: string
    category: string
    description?: string
    basePrice: string
    minimumQuantity?: number
    maximumQuantity?: number
    allowCustomSize?: boolean
    specifications?: Record<string, any>
  }
) {
  await getCurrentBusinessContext(businessId)

  const materialId = Math.random().toString(36).substring(7)

  await db.insert(printMaterials).values({
    id: materialId,
    businessId,
    name: data.name,
    category: data.category,
    description: data.description,
    basePrice: data.basePrice,
    minimumQuantity: data.minimumQuantity,
    maximumQuantity: data.maximumQuantity,
    allowCustomSize: data.allowCustomSize,
    specifications: data.specifications || {},
  })

  revalidatePath(`/dashboard/${businessId}/materials`)
  return materialId
}

export async function updatePrintMaterial(
  businessId: string,
  materialId: string,
  data: Partial<typeof printMaterials.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(printMaterials)
    .set(data)
    .where(
      and(
        eq(printMaterials.id, materialId),
        eq(printMaterials.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/materials`)
}

export async function deletePrintMaterial(
  businessId: string,
  materialId: string
) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(printMaterials)
    .where(
      and(
        eq(printMaterials.id, materialId),
        eq(printMaterials.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/materials`)
}

// Material Sizes
export async function getMaterialSizes(
  businessId: string,
  materialId: string
) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(materialSizes)
    .where(eq(materialSizes.materialId, materialId))
}

export async function createMaterialSize(
  businessId: string,
  materialId: string,
  data: {
    name: string
    width?: string
    height?: string
    unit?: string
    priceMultiplier: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const sizeId = Math.random().toString(36).substring(7)

  await db.insert(materialSizes).values({
    id: sizeId,
    materialId,
    name: data.name,
    width: data.width,
    height: data.height,
    unit: data.unit || 'inches',
    priceMultiplier: data.priceMultiplier,
  })

  revalidatePath(`/dashboard/${businessId}/materials`)
  return sizeId
}

export async function updateMaterialSize(
  businessId: string,
  sizeId: string,
  data: Partial<typeof materialSizes.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(materialSizes)
    .set(data)
    .where(eq(materialSizes.id, sizeId))

  revalidatePath(`/dashboard/${businessId}/materials`)
}

export async function deleteMaterialSize(businessId: string, sizeId: string) {
  await getCurrentBusinessContext(businessId)

  await db.delete(materialSizes).where(eq(materialSizes.id, sizeId))

  revalidatePath(`/dashboard/${businessId}/materials`)
}

// Finishing Options
export async function getFinishingOptions(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(finishingOptions)
    .where(eq(finishingOptions.businessId, businessId))
}

export async function createFinishingOption(
  businessId: string,
  data: {
    name: string
    description?: string
    pricePerUnit: string
    applicableTo?: string[]
  }
) {
  await getCurrentBusinessContext(businessId)

  const optionId = Math.random().toString(36).substring(7)

  await db.insert(finishingOptions).values({
    id: optionId,
    businessId,
    name: data.name,
    description: data.description,
    pricePerUnit: data.pricePerUnit,
    applicableTo: data.applicableTo || [],
  })

  revalidatePath(`/dashboard/${businessId}/materials`)
  return optionId
}

export async function updateFinishingOption(
  businessId: string,
  optionId: string,
  data: Partial<typeof finishingOptions.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(finishingOptions)
    .set(data)
    .where(
      and(
        eq(finishingOptions.id, optionId),
        eq(finishingOptions.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/materials`)
}

export async function deleteFinishingOption(
  businessId: string,
  optionId: string
) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(finishingOptions)
    .where(
      and(
        eq(finishingOptions.id, optionId),
        eq(finishingOptions.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/materials`)
}

// Pricing Rules
export async function getPricingRules(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(pricingRules)
    .where(eq(pricingRules.businessId, businessId))
}

export async function createPricingRule(
  businessId: string,
  data: {
    name: string
    materialId?: string
    ruleType: string
    conditions: Record<string, any>
    priceAdjustment: string
    adjustmentType: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const ruleId = Math.random().toString(36).substring(7)

  await db.insert(pricingRules).values({
    id: ruleId,
    businessId,
    name: data.name,
    materialId: data.materialId,
    ruleType: data.ruleType,
    conditions: data.conditions,
    priceAdjustment: data.priceAdjustment,
    adjustmentType: data.adjustmentType,
  })

  revalidatePath(`/dashboard/${businessId}/settings`)
  return ruleId
}

export async function updatePricingRule(
  businessId: string,
  ruleId: string,
  data: Partial<typeof pricingRules.$inferInsert>
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(pricingRules)
    .set(data)
    .where(
      and(
        eq(pricingRules.id, ruleId),
        eq(pricingRules.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/settings`)
}

export async function deletePricingRule(businessId: string, ruleId: string) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(pricingRules)
    .where(
      and(
        eq(pricingRules.id, ruleId),
        eq(pricingRules.businessId, businessId)
      )
    )

  revalidatePath(`/dashboard/${businessId}/settings`)
}
