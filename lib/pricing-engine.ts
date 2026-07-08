/**
 * GraphicPro Pricing Engine
 * Calculates dynamic pricing based on material, size, quantity, finishing, delivery, and express options
 */

export interface PricingCalculation {
  materialPrice: number
  sizeMultiplier: number
  quantityPrice: number
  finishingCost: number
  expressFee: number
  deliveryFee: number
  subtotal: number
  taxAmount: number
  discountAmount: number
  total: number
  breakdown: PriceBreakdown[]
}

export interface PriceBreakdown {
  label: string
  amount: number
  description?: string
}

export interface PricingInput {
  materialId: string
  sizeId: string
  quantity: number
  finishingIds?: string[]
  isExpress?: boolean
  deliveryRequired?: boolean
  couponCode?: string
}

export interface MaterialData {
  basePrice: number
  minimumQuantity: number
  maximumQuantity?: number
}

export interface SizeData {
  priceMultiplier: number
}

export interface FinishingData {
  pricePerUnit: number
}

export interface BusinessSettingsData {
  taxRate: number
  expressFeePct: number
  deliveryFeeFixed: number
  freeDeliveryThreshold?: number
}

export interface PricingRule {
  ruleType: 'quantity_discount' | 'bulk_pricing' | 'express_fee' | 'custom'
  conditions: {
    minQuantity?: number
    maxQuantity?: number
  }
  priceAdjustment: number
  adjustmentType: 'percentage' | 'fixed'
}

export interface CouponData {
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minimumOrderAmount?: number
}

export class PricingEngine {
  /**
   * Calculate complete order pricing
   */
  static calculatePrice(
    input: PricingInput,
    material: MaterialData,
    size: SizeData,
    finishing: FinishingData[],
    settings: BusinessSettingsData,
    rules: PricingRule[] = [],
    coupon?: CouponData
  ): PricingCalculation {
    const breakdown: PriceBreakdown[] = []

    // Validate quantity
    if (input.quantity < material.minimumQuantity) {
      throw new Error(
        `Minimum quantity is ${material.minimumQuantity}`
      )
    }
    if (
      material.maximumQuantity &&
      input.quantity > material.maximumQuantity
    ) {
      throw new Error(
        `Maximum quantity is ${material.maximumQuantity}`
      )
    }

    // 1. Base Material Price
    const materialPrice = material.basePrice
    breakdown.push({
      label: 'Base Material Price',
      amount: materialPrice,
    })

    // 2. Size Multiplier
    const sizeMultiplier = size.priceMultiplier
    breakdown.push({
      label: 'Size Adjustment',
      amount: 0,
      description: `${sizeMultiplier}x multiplier`,
    })

    // 3. Quantity Pricing (with bulk discounts)
    let quantityPrice = materialPrice * sizeMultiplier * input.quantity
    const applicableRule = this.findApplicableRule(input.quantity, rules)

    if (applicableRule) {
      const adjustment = this.applyPricingRule(
        quantityPrice,
        applicableRule
      )
      quantityPrice = adjustment.newPrice
      breakdown.push({
        label: 'Quantity Pricing',
        amount: quantityPrice,
        description: `${input.quantity} units`,
      })
      if (adjustment.discount > 0) {
        breakdown.push({
          label: 'Bulk Discount',
          amount: -adjustment.discount,
          description: `${applicableRule.adjustmentType === 'percentage' ? applicableRule.priceAdjustment + '%' : '$' + applicableRule.priceAdjustment} off`,
        })
      }
    } else {
      breakdown.push({
        label: 'Quantity Pricing',
        amount: quantityPrice,
        description: `${input.quantity} units`,
      })
    }

    // 4. Finishing Cost
    let finishingCost = 0
    if (input.finishingIds && input.finishingIds.length > 0) {
      finishingCost = finishing.reduce(
        (sum, f) => sum + f.pricePerUnit * input.quantity,
        0
      )
      breakdown.push({
        label: 'Finishing Options',
        amount: finishingCost,
        description: `${input.finishingIds.length} option(s)`,
      })
    }

    // 5. Express Fee
    let expressFee = 0
    if (input.isExpress) {
      expressFee =
        (quantityPrice + finishingCost) *
        (settings.expressFeePct / 100)
      breakdown.push({
        label: 'Express Service',
        amount: expressFee,
        description: `${settings.expressFeePct}% of order`,
      })
    }

    // 6. Delivery Fee
    let deliveryFee = 0
    const subtotalBeforeDelivery =
      quantityPrice + finishingCost + expressFee

    if (input.deliveryRequired) {
      if (
        settings.freeDeliveryThreshold &&
        subtotalBeforeDelivery >= settings.freeDeliveryThreshold
      ) {
        breakdown.push({
          label: 'Delivery',
          amount: 0,
          description: 'Free (threshold met)',
        })
      } else {
        deliveryFee = settings.deliveryFeeFixed
        breakdown.push({
          label: 'Delivery Fee',
          amount: deliveryFee,
        })
      }
    }

    // 7. Subtotal
    const subtotal =
      quantityPrice + finishingCost + expressFee + deliveryFee

    // 8. Discount (Coupon)
    let discountAmount = 0
    if (coupon) {
      if (
        !coupon.minimumOrderAmount ||
        subtotal >= coupon.minimumOrderAmount
      ) {
        if (coupon.discountType === 'percentage') {
          discountAmount = subtotal * (coupon.discountValue / 100)
        } else {
          discountAmount = coupon.discountValue
        }
        breakdown.push({
          label: 'Coupon Discount',
          amount: -discountAmount,
          description:
            coupon.discountType === 'percentage'
              ? `${coupon.discountValue}% off`
              : `$${coupon.discountValue} off`,
        })
      }
    }

    // 9. Tax
    const taxableAmount = subtotal - discountAmount
    const taxAmount = taxableAmount * (settings.taxRate / 100)
    if (taxAmount > 0) {
      breakdown.push({
        label: 'Tax',
        amount: taxAmount,
        description: `${settings.taxRate}%`,
      })
    }

    // 10. Total
    const total = subtotal - discountAmount + taxAmount

    return {
      materialPrice,
      sizeMultiplier,
      quantityPrice,
      finishingCost,
      expressFee,
      deliveryFee,
      subtotal,
      taxAmount,
      discountAmount,
      total,
      breakdown,
    }
  }

  /**
   * Find applicable pricing rule based on quantity
   */
  private static findApplicableRule(
    quantity: number,
    rules: PricingRule[]
  ): PricingRule | undefined {
    return rules.find((rule) => {
      const { minQuantity, maxQuantity } = rule.conditions
      if (minQuantity && quantity < minQuantity) return false
      if (maxQuantity && quantity > maxQuantity) return false
      return true
    })
  }

  /**
   * Apply pricing rule adjustment
   */
  private static applyPricingRule(
    price: number,
    rule: PricingRule
  ): { newPrice: number; discount: number } {
    let discount = 0

    if (rule.adjustmentType === 'percentage') {
      discount = price * (rule.priceAdjustment / 100)
    } else {
      discount = rule.priceAdjustment
    }

    return {
      newPrice: Math.max(0, price - discount),
      discount,
    }
  }

  /**
   * Calculate estimated production time
   */
  static calculateProductionTime(
    quantity: number,
    isExpress: boolean,
    businessSettings: {
      standardProductionDays: number
      expressProductionDays: number
    }
  ): {
    estimatedDays: number
    estimatedDate: Date
  } {
    const days = isExpress
      ? businessSettings.expressProductionDays
      : businessSettings.standardProductionDays

    const estimatedDate = new Date()
    estimatedDate.setDate(estimatedDate.getDate() + days)

    return {
      estimatedDays: days,
      estimatedDate,
    }
  }

  /**
   * Generate quote summary
   */
  static generateQuoteSummary(calculation: PricingCalculation): string {
    return calculation.breakdown
      .map((item) => {
        const amount =
          item.amount >= 0
            ? `$${item.amount.toFixed(2)}`
            : `-$${Math.abs(item.amount).toFixed(2)}`
        const desc = item.description ? ` (${item.description})` : ''
        return `${item.label}: ${amount}${desc}`
      })
      .join('\n')
  }
}
