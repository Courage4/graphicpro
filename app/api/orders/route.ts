import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, orderItems, customers } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { nanoid } from 'nanoid'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      businessId,
      materialId,
      sizeId,
      finishingIds = [],
      quantity,
      expressDelivery,
      deliveryRequired,
      deliveryAddress,
      customerName,
      customerEmail,
      customerPhone,
      totalPrice,
    } = body

    // Find or create customer
    let customer = await db
      .select()
      .from(customers)
      .where(eq(customers.email, customerEmail))
      .then((rows) => rows[0])

    if (!customer) {
      const [newCustomer] = await db
        .insert(customers)
        .values({
          id: `cust_${nanoid(16)}`,
          businessId,
          name: customerName,
          email: customerEmail,
          phone: customerPhone,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning()
      
      customer = newCustomer
    }

    // Create order
    const orderNumber = `ORD-${Date.now()}-${nanoid(6).toUpperCase()}`
    const [order] = await db
      .insert(orders)
      .values({
        id: `ord_${nanoid(16)}`,
        businessId,
        customerId: customer.id,
        orderNumber,
        status: 'pending-payment',
        totalPrice: totalPrice.toString(),
        currency: 'GHS',
        deliveryMethod: deliveryRequired ? 'delivery' : 'pickup',
        deliveryAddress: deliveryAddress || null,
        paymentStatus: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    // Create order item
    await db.insert(orderItems).values({
      id: `item_${nanoid(16)}`,
      orderId: order.id,
      materialId,
      sizeId,
      quantity,
      unitPrice: (parseFloat(totalPrice) / quantity).toString(),
      subtotal: totalPrice.toString(),
      finishingOptions: finishingIds,
      specialInstructions: expressDelivery ? 'Express delivery requested' : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Error creating order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
