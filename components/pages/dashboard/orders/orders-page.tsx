import { db } from '@/lib/db'
import { orders, customers, businessSettings } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'
import OrdersClient from '@/app/dashboard/[businessId]/orders/orders-client'

export default async function OrdersPage({ businessId }: { businessId: string }) {
  const [allOrders, settings] = await Promise.all([
    db
      .select({ order: orders, customer: customers })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(eq(orders.businessId, businessId))
      .orderBy(desc(orders.createdAt)),
    db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.businessId, businessId))
      .then((rows) => rows[0]),
  ])

  return (
    <OrdersClient
      businessId={businessId}
      initialOrders={allOrders}
      currency={settings?.currency || 'GHS'}
    />
  )
}
