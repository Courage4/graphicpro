import { db } from '@/lib/db'
import { orders, orderItems, customers, printMaterials, materialSizes, businesses, businessSettings } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

const statusSteps = [
  { key: 'pending-payment', label: 'Payment Pending', icon: '💳' },
  { key: 'paid', label: 'Payment Confirmed', icon: '✅' },
  { key: 'processing', label: 'Processing', icon: '⚙️' },
  { key: 'printing', label: 'Printing', icon: '🖨️' },
  { key: 'finishing', label: 'Finishing', icon: '✂️' },
  { key: 'ready', label: 'Ready for Pickup', icon: '📦' },
  { key: 'out-for-delivery', label: 'Out for Delivery', icon: '🚚' },
  { key: 'completed', label: 'Completed', icon: '🎉' },
]

export default async function OrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ businessId: string; orderNumber: string }>
  searchParams: Promise<{ email?: string }>
}) {
  const { businessId, orderNumber } = await params
  const { email } = await searchParams

  // Get order with customer info
  const order = await db
    .select({
      order: orders,
      customer: customers,
      business: businesses,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .innerJoin(businesses, eq(orders.businessId, businesses.id))
    .where(
      and(
        eq(orders.orderNumber, orderNumber),
        eq(orders.businessId, businessId)
      )
    )
    .then((rows) => rows[0])

  if (!order) {
    notFound()
  }

  // Verify email if provided
  if (email && order.customer.email !== email) {
    notFound()
  }

  // Get business settings for currency + whatsapp
  const settings = await db
    .select()
    .from(businessSettings)
    .where(eq(businessSettings.businessId, businessId))
    .then((rows) => rows[0])

  const currency = settings?.currency || 'GHS'
  const waNumber = (settings?.whatsappNumber || order.business.phone || '').replace(/\D/g, '')
  const waMessage = encodeURIComponent(`Hi, I'm enquiring about my order *${orderNumber}*. Can you give me an update please?`)

  // Get order items with material and size details
  const items = await db
    .select({
      item: orderItems,
      material: printMaterials,
      size: materialSizes,
    })
    .from(orderItems)
    .innerJoin(printMaterials, eq(orderItems.materialId, printMaterials.id))
    .leftJoin(materialSizes, eq(orderItems.sizeId, materialSizes.id))
    .where(eq(orderItems.orderId, order.order.id))

  // Calculate current step
  const currentStepIndex = statusSteps.findIndex((s) => s.key === order.order.status)
  const completedSteps = currentStepIndex >= 0 ? currentStepIndex + 1 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Header */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <Link href={`/${businessId}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            ← Back to Store
          </Link>
          <div className="text-sm text-muted-foreground">
            Order: <span className="font-mono font-semibold text-foreground">{orderNumber}</span>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-4xl px-4 py-12">
        {/* Header Card */}
        <Card className="p-8 mb-8 border-2 border-primary/20 shadow-xl">
          <div className="text-center">
            <div className="text-6xl mb-4">
              {statusSteps.find((s) => s.key === order.order.status)?.icon || '📦'}
            </div>
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              {statusSteps.find((s) => s.key === order.order.status)?.label || 'Processing'}
            </h1>
            <p className="text-muted-foreground mb-6">
              Your order is being handled with care
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10">
                <div className="text-sm text-muted-foreground mb-1">Order Date</div>
                <div className="font-semibold">
                  {new Date(order.order.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-secondary/10 to-primary/10">
                <div className="text-sm text-muted-foreground mb-1">Total Amount</div>
                <div className="font-semibold text-lg">
                  {currency} {parseFloat(order.order.totalPrice).toLocaleString()}
                </div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-accent/10 to-secondary/10">
                <div className="text-sm text-muted-foreground mb-1">Payment</div>
                <div className="font-semibold capitalize">
                  {order.order.paymentStatus}
                </div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10">
                <div className="text-sm text-muted-foreground mb-1">Delivery</div>
                <div className="font-semibold capitalize">
                  {order.order.deliveryMethod}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Progress Timeline */}
        <Card className="p-8 mb-8 shadow-xl">
          <h2 className="text-xl font-bold mb-8">Order Progress</h2>
          
          <div className="relative">
            {/* Progress Line */}
            <div className="absolute left-6 top-0 bottom-0 w-1 bg-muted">
              <div
                className="bg-gradient-to-b from-primary via-accent to-secondary transition-all duration-500"
                style={{
                  height: `${(completedSteps / statusSteps.length) * 100}%`,
                }}
              ></div>
            </div>

            {/* Steps */}
            <div className="space-y-8 relative">
              {statusSteps.map((step, index) => {
                const isCompleted = index < completedSteps
                const isCurrent = index === currentStepIndex
                const isCancelled = order.order.status === 'cancelled'

                return (
                  <div key={step.key} className="flex items-start gap-4 relative">
                    {/* Icon */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border-4 transition-all z-10 ${
                        isCurrent
                          ? 'bg-gradient-to-br from-primary to-accent border-background shadow-lg shadow-primary/50 animate-pulse'
                          : isCompleted
                          ? 'bg-gradient-to-br from-primary/20 to-accent/20 border-primary/50'
                          : 'bg-card border-muted'
                      }`}
                    >
                      {step.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 pt-2">
                      <h3
                        className={`font-semibold text-lg mb-1 ${
                          isCurrent
                            ? 'bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent'
                            : isCompleted
                            ? 'text-foreground'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {step.label}
                      </h3>
                      {isCurrent && (
                        <p className="text-sm text-muted-foreground">
                          Currently in progress...
                        </p>
                      )}
                      {isCompleted && !isCurrent && (
                        <p className="text-sm text-muted-foreground">
                          ✓ Completed
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}

              {order.order.status === 'cancelled' && (
                <div className="flex items-start gap-4 relative">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl border-4 bg-destructive/20 border-destructive z-10">
                    ❌
                  </div>
                  <div className="flex-1 pt-2">
                    <h3 className="font-semibold text-lg mb-1 text-destructive">
                      Order Cancelled
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      This order has been cancelled
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Order Items */}
        <Card className="p-8 mb-8 shadow-xl">
          <h2 className="text-xl font-bold mb-6">Order Items</h2>
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.item.id}
                className="flex items-center gap-4 p-4 rounded-lg bg-gradient-to-r from-primary/5 to-secondary/5 border border-primary/20"
              >
                <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-3xl">
                  🖨️
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{item.material.name}</h3>
                  {item.size && (
                    <p className="text-sm text-muted-foreground">
                      Size: {item.size.name} ({item.size.width} × {item.size.height})
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Quantity: {item.item.quantity}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">
                    {currency} {parseFloat(item.item.subtotal).toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    @ {currency} {parseFloat(item.item.unitPrice).toLocaleString()} each
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Customer Info */}
        <Card className="p-8 shadow-xl">
          <h2 className="text-xl font-bold mb-6">Delivery Information</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <div className="text-sm text-muted-foreground mb-1">Customer Name</div>
              <div className="font-semibold">{order.customer.name}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Phone</div>
              <div className="font-semibold">{order.customer.phone}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-1">Email</div>
              <div className="font-semibold">{order.customer.email}</div>
            </div>
            {order.order.deliveryAddress && (
              <div className="md:col-span-2">
                <div className="text-sm text-muted-foreground mb-1">Delivery Address</div>
                <div className="font-semibold">{order.order.deliveryAddress}</div>
              </div>
            )}
          </div>
        </Card>

        {/* Contact Support */}
        <div className="mt-8 text-center">
          <p className="text-muted-foreground mb-4">Need help with your order?</p>
          <div className="flex gap-3 justify-center flex-wrap">
            {order.business.email && (
              <a href={`mailto:${order.business.email}?subject=Order ${orderNumber}`}>
                <Button variant="outline" className="gap-2">📧 Email Us</Button>
              </a>
            )}
            {order.business.phone && (
              <a href={`tel:${order.business.phone}`}>
                <Button variant="outline" className="gap-2">📞 Call Us</Button>
              </a>
            )}
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}?text=${waMessage}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white">
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Chat on WhatsApp
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
