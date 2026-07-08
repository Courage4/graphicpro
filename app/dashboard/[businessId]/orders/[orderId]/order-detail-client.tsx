'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface Order {
  id: string
  orderNumber: string
  status: string
  totalPrice: string
  paymentStatus: string
  deliveryMethod: string
  deliveryAddress: string | null
  createdAt: Date
  updatedAt: Date
}

interface Customer {
  id: string
  name: string
  email: string
  phone: string
}

interface OrderItem {
  item: {
    id: string
    quantity: number
    unitPrice: string
    subtotal: string
    specialInstructions: string | null
  }
  material: {
    id: string
    name: string
    category: string
    description: string | null
  }
  size: {
    id: string
    name: string
    width: string
    height: string
    unit: string
  } | null
}

const STATUS_OPTIONS = [
  { value: 'pending-payment', label: 'Pending Payment', icon: '💳' },
  { value: 'paid', label: 'Payment Confirmed', icon: '✅' },
  { value: 'processing', label: 'Processing', icon: '⚙️' },
  { value: 'printing', label: 'Printing', icon: '🖨️' },
  { value: 'finishing', label: 'Finishing', icon: '✂️' },
  { value: 'ready', label: 'Ready for Pickup', icon: '📦' },
  { value: 'out-for-delivery', label: 'Out for Delivery', icon: '🚚' },
  { value: 'completed', label: 'Completed', icon: '🎉' },
  { value: 'cancelled', label: 'Cancelled', icon: '❌' },
]

export default function OrderDetailClient({
  businessId,
  order,
  customer,
  items,
  currency,
}: {
  businessId: string
  order: Order
  customer: Customer
  items: OrderItem[]
  currency: string
}) {
  const router = useRouter()
  const [status, setStatus] = useState(order.status)
  const [updating, setUpdating] = useState(false)
  const [confirmingPayment, setConfirmingPayment] = useState(false)

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === status)

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        setStatus(newStatus)
        router.refresh()
      }
    } catch (error) {
      console.error('Failed to update status:', error)
    } finally {
      setUpdating(false)
    }
  }

  const handleConfirmPayment = async () => {
    if (!confirm('Confirm that payment has been received for this order?')) {
      return
    }

    setConfirmingPayment(true)
    try {
      const res = await fetch(`/api/orders/${order.id}/confirm-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (res.ok) {
        router.refresh()
        alert('Payment confirmed successfully!')
      } else {
        alert('Failed to confirm payment')
      }
    } catch (error) {
      console.error('Failed to confirm payment:', error)
      alert('Failed to confirm payment')
    } finally {
      setConfirmingPayment(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-0">
        <div className="flex items-center gap-3">
          <Link href={`/dashboard/${businessId}/orders`}>
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-mono">{order.orderNumber}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-2xl sm:text-3xl">
          {currentStatus?.icon}
        </div>
      </div>

      {/* Status Card */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Current Status</p>
            <p className="text-xl sm:text-2xl font-bold capitalize">
              {currentStatus?.label || status}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Update Status</label>
            <select
              value={status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              disabled={updating}
              className="w-full sm:w-auto min-w-[200px] h-10 px-3 rounded-lg border border-input bg-background text-sm"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.icon} {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-xl sm:text-2xl">📦</span>
              Order Items
            </h2>
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.item.id} className="p-4 rounded-lg border bg-muted/30">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl sm:text-3xl flex-shrink-0">
                      🖨️
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base">{item.material.name}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground capitalize">
                        {item.material.category.replace('-', ' ')}
                      </p>
                      {item.size && (
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                          Size: {item.size.name} ({item.size.width} × {item.size.height} {item.size.unit})
                        </p>
                      )}
                      <p className="text-xs sm:text-sm font-medium mt-2">
                        Quantity: {item.item.quantity}
                      </p>
                      {item.item.specialInstructions && (
                        <p className="text-xs text-muted-foreground mt-2 italic">
                          Note: {item.item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-bold text-base sm:text-lg">
                        {currency} {parseFloat(item.item.subtotal).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        @ {currency} {parseFloat(item.item.unitPrice).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-base sm:text-lg">Total Amount</span>
                <span className="font-bold text-xl sm:text-2xl text-primary">
                  {currency} {parseFloat(order.totalPrice).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>
        </div>

        {/* Customer & Delivery Info */}
        <div className="space-y-4">
          {/* Customer Info */}
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-xl sm:text-2xl">👤</span>
              Customer
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Name</p>
                <p className="font-semibold">{customer.name}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Email</p>
                <p className="font-semibold break-all">{customer.email}</p>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Phone</p>
                <p className="font-semibold">{customer.phone}</p>
              </div>
            </div>
          </Card>

          {/* Delivery Info */}
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-xl sm:text-2xl">🚚</span>
              Delivery
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Method</p>
                <p className="font-semibold capitalize">{order.deliveryMethod}</p>
              </div>
              {order.deliveryAddress && (
                <div>
                  <p className="text-muted-foreground mb-1">Address</p>
                  <p className="font-semibold">{order.deliveryAddress}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Payment Info */}
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-xl sm:text-2xl">💳</span>
              Payment
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-muted-foreground mb-1">Status</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                  order.paymentStatus === 'paid'
                    ? 'bg-green-500/10 text-green-600'
                    : order.paymentStatus === 'failed'
                    ? 'bg-red-500/10 text-red-600'
                    : 'bg-yellow-500/10 text-yellow-600'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">Total</p>
                <p className="font-bold text-lg text-primary">
                  {currency} {parseFloat(order.totalPrice).toLocaleString()}
                </p>
              </div>
              {order.paymentStatus !== 'paid' && (
                <div className="pt-3 border-t">
                  <Button
                    onClick={handleConfirmPayment}
                    disabled={confirmingPayment}
                    className="w-full bg-green-600 hover:bg-green-700 text-white"
                    size="sm"
                  >
                    {confirmingPayment ? 'Confirming...' : '✓ Confirm Payment'}
                  </Button>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Mark this order as paid
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
