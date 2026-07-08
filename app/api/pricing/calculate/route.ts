import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import {
  printMaterials,
  materialSizes,
  finishingOptions,
  businessSettings,
  pricingRules,
  coupons,
} from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { PricingEngine } from '@/lib/pricing-engine'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const {
      businessId,
      materialId,
      sizeId,
      quantity,
      finishingIds = [],
      isExpress = false,
      deliveryRequired = false,
      couponCode,
      serviceType,
      overrideBasePrice,
    } = body

    // Validate required fields
    if (!businessId || !materialId || !sizeId || !quantity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get material data
    const material = await db
      .select()
      .from(printMaterials)
      .where(
        and(
          eq(printMaterials.id, materialId),
          eq(printMaterials.businessId, businessId)
        )
      )
      .then((rows) => rows[0])

    if (!material) {
      return NextResponse.json(
        { error: 'Material not found' },
        { status: 404 }
      )
    }

    // Use override price if provided, otherwise use material's base price
    const basePrice = overrideBasePrice || material.basePrice

    // Get size data
    const size = await db
      .select()
      .from(materialSizes)
      .where(eq(materialSizes.id, sizeId))
      .then((rows) => rows[0])

    if (!size) {
      return NextResponse.json(
        { error: 'Size not found' },
        { status: 404 }
      )
    }

    // Get finishing options
    const finishing =
      finishingIds.length > 0
        ? await db
            .select()
            .from(finishingOptions)
            .where(eq(finishingOptions.businessId, businessId))
            .then((rows) =>
              rows.filter((f) => finishingIds.includes(f.id))
            )
        : []

    // Get business settings
    const settings = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0])

    if (!settings) {
      return NextResponse.json(
        { error: 'Business settings not found' },
        { status: 404 }
      )
    }

    // Get pricing rules
    const rules = await db
      .select()
      .from(pricingRules)
      .where(
        and(
          eq(pricingRules.businessId, businessId),
          eq(pricingRules.active, true)
        )
      )

    // Get coupon if provided
    let coupon
    if (couponCode) {
      coupon = await db
        .select()
        .from(coupons)
        .where(
          and(
            eq(coupons.businessId, businessId),
            eq(coupons.code, couponCode.toUpperCase()),
            eq(coupons.active, true)
          )
        )
        .then((rows) => rows[0])

      if (!coupon) {
        return NextResponse.json(
          { error: 'Invalid or expired coupon' },
          { status: 400 }
        )
      }

      // Check coupon validity
      const now = new Date()
      if (coupon.validFrom && new Date(coupon.validFrom) > now) {
        return NextResponse.json(
          { error: 'Coupon not yet valid' },
          { status: 400 }
        )
      }
      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return NextResponse.json(
          { error: 'Coupon has expired' },
          { status: 400 }
        )
      }
      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
        return NextResponse.json(
          { error: 'Coupon usage limit reached' },
          { status: 400 }
        )
      }
    }

    // Calculate pricing
    const calculation = PricingEngine.calculatePrice(
      {
        materialId,
        sizeId,
        quantity: parseInt(quantity),
        finishingIds,
        isExpress,
        deliveryRequired,
        couponCode,
      },
      {
        basePrice: parseFloat(basePrice),
        minimumQuantity: material.minimumQuantity || 1,
        maximumQuantity: material.maximumQuantity || undefined,
      },
      {
        priceMultiplier: parseFloat(size.priceMultiplier),
      },
      finishing.map((f) => ({
        pricePerUnit: parseFloat(f.pricePerUnit),
      })),
      {
        taxRate: parseFloat(settings.taxRate || '0'),
        expressFeePct: parseFloat(settings.expressFeePct || '0'),
        deliveryFeeFixed: parseFloat(settings.deliveryFeeFixed || '0'),
        freeDeliveryThreshold: settings.freeDeliveryThreshold
          ? parseFloat(settings.freeDeliveryThreshold)
          : undefined,
      },
      rules.map((r) => ({
        ruleType: r.ruleType as any,
        conditions: r.conditions as any,
        priceAdjustment: parseFloat(r.priceAdjustment || '0'),
        adjustmentType: r.adjustmentType as any,
      })),
      coupon
        ? {
            discountType: coupon.discountType as any,
            discountValue: parseFloat(coupon.discountValue),
            minimumOrderAmount: coupon.minimumOrderAmount
              ? parseFloat(coupon.minimumOrderAmount)
              : undefined,
          }
        : undefined
    )

    return NextResponse.json({
      success: true,
      calculation,
      material: {
        id: material.id,
        name: material.name,
        category: material.category,
      },
      size: {
        id: size.id,
        name: size.name,
      },
      currency: settings.currency,
    })
  } catch (error: any) {
    console.error('Pricing calculation error:', error)
    return NextResponse.json(
      { error: error.message || 'Pricing calculation failed' },
      { status: 500 }
    )
  }
}
