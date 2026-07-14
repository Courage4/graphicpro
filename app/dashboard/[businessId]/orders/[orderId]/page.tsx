import { db } from '@/lib/db'
import { orders, customers, orderItems, printMaterials, materialSizes, businessSettings } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import OrderDetailClient from './order-detail-client'

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ businessId: string; orderId: string }>
}) {
  const { businessId, orderId } = await params

  const [orderData, items, settings] = await Promise.all([
    db
      .select({ order: orders, customer: customers })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))
      .then((rows) => rows[0]),
    db
      .select({ item: orderItems, material: printMaterials, size: materialSizes })
      .from(orderItems)
      .innerJoin(printMaterials, eq(orderItems.materialId, printMaterials.id))
      .leftJoin(materialSizes, eq(orderItems.sizeId, materialSizes.id))
      .where(eq(orderItems.orderId, orderId)),
    db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0]),
  ])

  if (!orderData) notFound()

  return (
    <OrderDetailClient
      businessId={businessId}
      order={orderData.order}
      customer={orderData.customer}
      items={items}
      currency={settings?.currency || 'GHS'}
      whatsappNumber={settings?.whatsappNumber || null}
    />
  )
}
