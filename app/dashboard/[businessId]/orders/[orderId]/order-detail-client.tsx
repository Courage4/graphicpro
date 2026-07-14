'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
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
  artworkUrl: string | null
  notes: string | null
  specialInstructions: string | null
  createdAt: Date
}

interface Customer {
  id: string
  name: string
  email: string
  phone: string | null
}

interface OrderItem {
  item: {
    id: string
    quantity: number
    unitPrice: string
    subtotal: string
    specialInstructions: string | null
  }
  material: { id: string; name: string; category: string }
  size: { id: string; name: string; width: string; height: string; unit: string } | null
}

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending', icon: '🕐' },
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

const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']

function isImage(url: string) {
  const lower = url.toLowerCase().split('?')[0]
  return IMAGE_EXTS.some((ext) => lower.endsWith(ext))
}

function fileExtLabel(url: string) {
  const parts = url.split('.')
  return parts[parts.length - 1].toUpperCase().split('?')[0]
}

export default function OrderDetailClient({
  businessId,
  order,
  customer,
  items,
  currency,
  whatsappNumber,
}: {
  businessId: string
  order: Order
  customer: Customer
  items: OrderItem[]
  currency: string
  whatsappNumber: string | null
}) {
  const router = useRouter()
  const [status, setStatus] = useState(order.status)
  const [updating, setUpdating] = useState(false)
  const [confirmingPayment, setConfirmingPayment] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === status)
  const artwork = order.artworkUrl
  const artworkIsImage = artwork ? isImage(artwork) : false

  // WhatsApp message — request files if no artwork, otherwise follow up on order
  const waNumber = (whatsappNumber || customer.phone || '').replace(/\D/g, '')
  const waMessageNoArtwork = `Hi ${customer.name}, this is regarding your order *${order.orderNumber}*.\n\nWe noticed you haven't uploaded your design file yet. Please send us your artwork (AI, PSD, PDF, PNG, or SVG) so we can proceed with your order.\n\nThank you! 🙏`
  const waMessageFollowUp = `Hi ${customer.name}, this is regarding your order *${order.orderNumber}*.\n\nWe'd like to follow up on your order. Please let us know if you have any questions or additional instructions.\n\nThank you! 🙏`
  const waMessage = artwork ? waMessageFollowUp : waMessageNoArtwork

  const handleStatusUpdate = async (newStatus: string) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) { setStatus(newStatus); router.refresh() }
    } finally {
      setUpdating(false)
    }
  }

  const handleConfirmPayment = async () => {
    if (!confirm('Confirm that payment has been received?')) return
    setConfirmingPayment(true)
    try {
      const res = await fetch(`/api/orders/${order.id}/confirm-payment`, { method: 'POST' })
      if (res.ok) { router.refresh() }
      else alert('Failed to confirm payment')
    } finally {
      setConfirmingPayment(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-0">
        <div className="flex items-center gap-3">
          <Link href={`/dashboard/${businessId}/orders`}>
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-mono">{order.orderNumber}</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        <span className="text-3xl px-4 sm:px-0">{currentStatus?.icon}</span>
      </div>

      {/* Status bar */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Current Status</p>
            <p className="text-xl font-bold">{currentStatus?.label || status}</p>
          </div>
          <div>
            <p className="text-xs font-medium mb-1.5">Update Status</p>
            <select
              value={status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              disabled={updating}
              className="w-full sm:w-auto min-w-[200px] h-10 px-3 rounded-lg border border-input bg-background text-sm"
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.icon} {o.label}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3 px-4 sm:px-0">
        {/* Left: items + artwork + notes */}
        <div className="lg:col-span-2 space-y-6">

          {/* Order Items */}
          <Card className="p-4 sm:p-6">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">📦 Order Items</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.item.id} className="flex gap-3 p-3 rounded-lg border bg-muted/30">
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl shrink-0">
                    🖨️
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{item.material.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{item.material.category.replace('-', ' ')}</p>
                    {item.size && (
                      <p className="text-xs text-muted-foreground">
                        Size: {item.size.name} ({item.size.width} × {item.size.height} {item.size.unit})
                      </p>
                    )}
                    <p className="text-xs font-medium mt-1">Qty: {item.item.quantity}</p>
                    {item.item.specialInstructions && (
                      <p className="text-xs text-muted-foreground mt-1 italic">📝 {item.item.specialInstructions}</p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold">{currency} {parseFloat(item.item.subtotal).toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">@ {currency} {parseFloat(item.item.unitPrice).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between items-center">
              <span className="font-semibold">Total</span>
              <span className="font-bold text-xl text-primary">{currency} {parseFloat(order.totalPrice).toLocaleString()}</span>
            </div>
          </Card>

          {/* Artwork / Design File */}
          <Card className="p-4 sm:p-6">
            <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">🎨 Design File / Artwork</h2>

            {artwork ? (
              <div className="space-y-3">
                {artworkIsImage ? (
                  <>
                    {/* Thumbnail — click to open lightbox */}
                    <div
                      className="relative w-full max-w-sm rounded-xl overflow-hidden border-2 border-primary/20 cursor-zoom-in hover:border-primary/50 transition-colors"
                      onClick={() => setLightboxOpen(true)}
                    >
                      <Image
                        src={artwork}
                        alt="Customer artwork"
                        width={400}
                        height={300}
                        className="object-contain w-full h-auto"
                        unoptimized
                      />
                      <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
                        <span className="opacity-0 hover:opacity-100 text-white text-sm font-medium bg-black/50 px-3 py-1 rounded-full transition-opacity">
                          🔍 Click to enlarge
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <a href={artwork} download target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">⬇️ Download</Button>
                      </a>
                      <a href={artwork} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm">↗️ Open Full Size</Button>
                      </a>
                    </div>
                  </>
                ) : (
                  /* Non-image file (PDF, AI, PSD, ZIP) */
                  <div className="flex items-center gap-4 p-4 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center text-2xl shrink-0">
                      📄
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">{fileExtLabel(artwork)} File</p>
                      <p className="text-xs text-muted-foreground truncate">{artwork.split('/').pop()}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <a href={artwork} download target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="bg-gradient-to-r from-primary to-accent">⬇️ Download</Button>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* No artwork uploaded */
              <div className="p-6 rounded-xl border-2 border-dashed border-muted-foreground/20 text-center space-y-3">
                <div className="text-4xl">📭</div>
                <p className="text-sm font-medium">No artwork uploaded yet</p>
                <p className="text-xs text-muted-foreground">The customer hasn't uploaded a design file.</p>
                {waNumber && (
                  <a
                    href={`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessageNoArtwork)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button size="sm" className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2 mt-1">
                      <WhatsAppIcon />
                      Request Artwork via WhatsApp
                    </Button>
                  </a>
                )}
              </div>
            )}
          </Card>

          {/* Notes / Special Instructions */}
          {(order.notes || order.specialInstructions) && (
            <Card className="p-4 sm:p-6">
              <h2 className="font-semibold text-lg mb-3 flex items-center gap-2">📝 Notes & Instructions</h2>
              <div className="space-y-3">
                {order.notes && (
                  <div className="p-3 rounded-lg bg-muted/40 text-sm">
                    <p className="text-xs text-muted-foreground mb-1 font-medium">Customer Notes</p>
                    <p>{order.notes}</p>
                  </div>
                )}
                {order.specialInstructions && (
                  <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-sm">
                    <p className="text-xs text-amber-600 mb-1 font-medium">⚠️ Special Instructions</p>
                    <p>{order.specialInstructions}</p>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Right: customer, delivery, payment, contact */}
        <div className="space-y-4">

          {/* Customer */}
          <Card className="p-4 sm:p-6">
            <h2 className="font-semibold mb-4 flex items-center gap-2">👤 Customer</h2>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-semibold">{customer.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <a href={`mailto:${customer.email}`} className="font-medium text-primary hover:underline break-all">
                  {customer.email}
                </a>
              </div>
              {customer.phone && (
                <div>
                  <p className="text-xs text-muted-foreground">Phone</p>
                  <a href={`tel:${customer.phone}`} className="font-medium hover:underline">
                    {customer.phone}
                  </a>
                </div>
              )}
            </div>

            {/* Contact buttons */}
            <div className="mt-4 pt-4 border-t space-y-2">
              {customer.phone && (
                <a href={`tel:${customer.phone}`} className="block">
                  <Button variant="outline" size="sm" className="w-full gap-2">📞 Call Customer</Button>
                </a>
              )}
              {waNumber && (
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button size="sm" className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white gap-2">
                    <WhatsAppIcon />
                    {artwork ? 'Chat on WhatsApp' : 'Request Files via WhatsApp'}
                  </Button>
                </a>
              )}
            </div>
          </Card>

          {/* Delivery */}
          <Card className="p-4 sm:p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2">🚚 Delivery</h2>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Method</p>
                <p className="font-semibold capitalize">{order.deliveryMethod}</p>
              </div>
              {order.deliveryAddress && (
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="font-medium">{order.deliveryAddress}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Payment */}
          <Card className="p-4 sm:p-6">
            <h2 className="font-semibold mb-3 flex items-center gap-2">💳 Payment</h2>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Status</p>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  order.paymentStatus === 'paid'
                    ? 'bg-green-500/10 text-green-600'
                    : order.paymentStatus === 'failed'
                    ? 'bg-red-500/10 text-red-600'
                    : 'bg-yellow-500/10 text-yellow-600'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">Amount</p>
                <p className="font-bold text-primary">{currency} {parseFloat(order.totalPrice).toLocaleString()}</p>
              </div>
            </div>
            {order.paymentStatus !== 'paid' && (
              <div className="mt-4 pt-3 border-t">
                <Button
                  onClick={handleConfirmPayment}
                  disabled={confirmingPayment}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                  size="sm"
                >
                  {confirmingPayment ? 'Confirming...' : '✓ Mark as Paid'}
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Lightbox */}
      {lightboxOpen && artwork && artworkIsImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300 transition-colors"
            onClick={() => setLightboxOpen(false)}
          >
            ✕
          </button>
          <div className="relative max-w-5xl max-h-[90vh] w-full" onClick={(e) => e.stopPropagation()}>
            <Image
              src={artwork}
              alt="Artwork full size"
              width={1200}
              height={900}
              className="object-contain w-full h-auto max-h-[85vh] rounded-lg"
              unoptimized
            />
            <div className="flex gap-3 justify-center mt-4">
              <a href={artwork} download target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-white/10">
                  ⬇️ Download
                </Button>
              </a>
              <a href={artwork} target="_blank" rel="noopener noreferrer">
                <Button size="sm" variant="outline" className="text-white border-white/30 hover:bg-white/10">
                  ↗️ Open Original
                </Button>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  )
}
