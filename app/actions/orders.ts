'use server'

import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orders, orderItems, payments } from '@/lib/db/schema'
import { and, eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { getCurrentBusinessContext } from './business'

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

export async function getOrders(businessId: string) {
  await getCurrentBusinessContext(businessId)

  return db
    .select()
    .from(orders)
    .where(eq(orders.businessId, businessId))
}

export async function getOrder(businessId: string, orderId: string) {
  await getCurrentBusinessContext(businessId)

  const order = await db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))

  if (!order[0]) return null

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))

  return {
    ...order[0],
    items,
  }
}

export async function createOrder(
  businessId: string,
  data: {
    customerId: string
    orderNumber: string
    status?: string
    totalPrice: string
    notes?: string
    dueDate?: string
    deliveryAddress?: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const orderId = Math.random().toString(36).substring(7)

  await db.insert(orders).values({
    id: orderId,
    businessId,
    customerId: data.customerId,
    orderNumber: data.orderNumber,
    status: data.status || 'pending',
    totalPrice: data.totalPrice,
    currency: 'USD',
    notes: data.notes,
    dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
    deliveryAddress: data.deliveryAddress,
  })

  revalidatePath(`/dashboard/${businessId}/orders`)
  return orderId
}

export async function updateOrderStatus(
  businessId: string,
  orderId: string,
  status: string
) {
  await getCurrentBusinessContext(businessId)

  await db
    .update(orders)
    .set({ status })
    .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))

  revalidatePath(`/dashboard/${businessId}/orders`)
}

export async function addOrderItem(
  businessId: string,
  orderId: string,
  data: {
    productId: string
    quantity: number
    unitPrice: string
    customizations?: Record<string, any>
  }
) {
  await getCurrentBusinessContext(businessId)

  const itemId = Math.random().toString(36).substring(7)

  await db.insert(orderItems).values({
    id: itemId,
    orderId,
    materialId: data.productId,
    quantity: data.quantity,
    unitPrice: data.unitPrice,
    subtotal: (parseFloat(data.unitPrice) * data.quantity).toFixed(2),
    customizations: data.customizations || {},
  })

  revalidatePath(`/dashboard/${businessId}/orders`)
  return itemId
}

export async function deleteOrder(businessId: string, orderId: string) {
  await getCurrentBusinessContext(businessId)

  await db
    .delete(orders)
    .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))

  revalidatePath(`/dashboard/${businessId}/orders`)
}

export async function recordPayment(
  businessId: string,
  orderId: string,
  data: {
    amount: string
    status: string
    paymentMethod?: string
    transactionId?: string
  }
) {
  await getCurrentBusinessContext(businessId)

  const paymentId = Math.random().toString(36).substring(7)

  await db.insert(payments).values({
    id: paymentId,
    orderId,
    businessId,
    amount: data.amount,
    currency: 'USD',
    status: data.status,
    paymentMethod: data.paymentMethod,
    transactionId: data.transactionId,
  })

  await db
    .update(orders)
    .set({ paymentStatus: 'paid' })
    .where(and(eq(orders.id, orderId), eq(orders.businessId, businessId)))

  revalidatePath(`/dashboard/${businessId}/orders`)
  return paymentId
}
