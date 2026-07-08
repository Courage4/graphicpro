import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, customers, orderItems } from '@/lib/db/schema'
import { nanoid } from 'nanoid'
import { eq, and } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      businessId,
      customerName,
      customerEmail,
      customerPhone,
      materialId,
      sizeId,
      finishingIds = [],
      quantity,
      servicesSelected,
      totalPrice,
      deliveryOption,
      deliveryAddress,
      artworkUrl,
      specialInstructions,
      expressDelivery,
    } = body

    // Validate required fields
    if (!businessId || !customerName || !customerEmail || !materialId || !sizeId || !quantity || !totalPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if at least one service is selected
    if (!servicesSelected || (!servicesSelected.design && !servicesSelected.print && !servicesSelected.cut)) {
      return NextResponse.json(
        { error: 'Please select at least one service' },
        { status: 400 }
      )
    }

    // Find or create customer
    let customer = await db
      .select()
      .from(customers)
      .where(
        and(
          eq(customers.businessId, businessId),
          eq(customers.email, customerEmail)
        )
      )
      .then((rows) => rows[0])

    if (!customer) {
      // Create new customer
      const customerId = `cust_${nanoid(16)}`
      const [newCustomer] = await db
        .insert(customers)
        .values({
          id: customerId,
          businessId,
          name: customerName,
          email: customerEmail,
          phone: customerPhone || null,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning()
      customer = newCustomer
    }

    // Generate order number
    const orderNumber = `ORD-${Date.now()}-${nanoid(6).toUpperCase()}`

    // Create order
    const orderId = `ord_${nanoid(16)}`
    const [order] = await db
      .insert(orders)
      .values({
        id: orderId,
        businessId,
        customerId: customer.id,
        orderNumber,
        status: 'pending',
        servicesSelected: servicesSelected,
        totalPrice: totalPrice.toString(),
        currency: 'GHS',
        notes: specialInstructions || null,
        artworkUrl: artworkUrl || null,
        deliveryMethod: deliveryOption || 'pickup',
        deliveryAddress: deliveryAddress || null,
        paymentStatus: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    // Create order item
    const orderItemId = `item_${nanoid(16)}`
    await db
      .insert(orderItems)
      .values({
        id: orderItemId,
        orderId: order.id,
        materialId: materialId,
        sizeId: sizeId,
        quantity: quantity,
        unitPrice: (totalPrice / quantity).toFixed(2),
        subtotal: totalPrice.toString(),
        specialInstructions: specialInstructions || null,
        createdAt: new Date(),
      })

    return NextResponse.json({
      success: true,
      order: {
        id: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        totalPrice: order.totalPrice,
      },
    })
  } catch (error: any) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to create order' },
      { status: 500 }
    )
  }
}
