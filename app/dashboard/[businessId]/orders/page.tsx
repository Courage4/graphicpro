import { db } from '@/lib/db'
import { orders, customers, orderItems, printMaterials, businessSettings } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Link from 'next/link'
import OrdersClient from './orders-client'

export default async function OrdersPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params

  // Fetch all orders with customer info
  const allOrders = await db
    .select({
      order: orders,
      customer: customers,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(eq(orders.businessId, businessId))
    .orderBy(desc(orders.createdAt))

  // Fetch business settings for currency
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  const currency = settings?.currency || 'GHS'

  return <OrdersClient businessId={businessId} initialOrders={allOrders} currency={currency} />
}
