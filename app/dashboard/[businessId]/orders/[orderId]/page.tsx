import { db } from '@/lib/db'
import { orders, customers, orderItems, printMaterials, materialSizes, businesses, businessSettings } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import OrderDetailClient from './order-detail-client'

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ businessId: string; orderId: string }>
}) {
  const { businessId, orderId } = await params

  // Fetch order with customer
  const orderData = await db
    .select({
      order: orders,
      customer: customers,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))
    .then((rows) => rows[0])

  if (!orderData) {
    notFound()
  }

  // Fetch order items with materials and sizes
  const items = await db
    .select({
      item: orderItems,
      material: printMaterials,
      size: materialSizes,
    })
    .from(orderItems)
    .innerJoin(printMaterials, eq(orderItems.materialId, printMaterials.id))
    .leftJoin(materialSizes, eq(orderItems.sizeId, materialSizes.id))
    .where(eq(orderItems.orderId, orderId))

  // Get business settings for currency
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  return (
    <OrderDetailClient
      businessId={businessId}
      order={orderData.order}
      customer={orderData.customer}
      items={items}
      currency={settings?.currency || 'GHS'}
    />
  )
}
