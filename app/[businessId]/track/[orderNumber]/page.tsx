import { db } from '@/lib/db'
import { orders, orderItems, customers, printMaterials, materialSizes, businesses, businessSettings } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import OrderTrackingPage from '@/components/pages/store/track/order-tracking-page'

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ businessId: string; orderNumber: string }>
  searchParams: Promise<{ email?: string }>
}) {
  const { businessId, orderNumber } = await params
  const { email } = await searchParams

  const order = await db
    .select({ order: orders, customer: customers, business: businesses })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .innerJoin(businesses, eq(orders.businessId, businesses.id))
    .where(and(eq(orders.orderNumber, orderNumber), eq(orders.businessId, businessId)))
    .then((rows) => rows[0])

  if (!order) notFound()
  if (email && order.customer.email !== email) notFound()

  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  const items = await db
    .select({ item: orderItems, material: printMaterials, size: materialSizes })
    .from(orderItems)
    .innerJoin(printMaterials, eq(orderItems.materialId, printMaterials.id))
    .leftJoin(materialSizes, eq(orderItems.sizeId, materialSizes.id))
    .where(eq(orderItems.orderId, order.order.id))

  const currency = settings?.currency || 'GHS'
  const waNumber = (settings?.whatsappNumber || order.business.phone || '').replace(/\D/g, '')
  const waMessage = encodeURIComponent(`Hi, I'm enquiring about my order *${orderNumber}*. Can you give me an update please?`)

  return (
    <OrderTrackingPage
      businessId={businessId}
      orderNumber={orderNumber}
      order={order}
      items={items}
      currency={currency}
      waNumber={waNumber}
      waMessage={waMessage}
    />
  )
}
