'use client'

import { use, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Spec = {
  pricingMode: 'area_based' | 'unit_based'
  unitPrice: string
  unit: 'sqft' | 'sqinch' | 'piece'
}

type Material = {
  id: string
  name: string
  category: string
  description: string | null
  basePrice: string
  minimumQuantity: number | null
  active: boolean
  specifications: Spec | null
}

type Finishing = {
  id: string
  name: string
  description: string | null
  price: string
}

type BusinessInfo = {
  business: { name: string; phone: string | null; email: string }
  settings: { currency: string; whatsappNumber: string | null; taxRate: string | null; deliveryFeeFixed: string | null } | null
}

export default function OrderPage({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = use(params)
  const searchParams = useSearchParams()
  const preselectedMaterialId = searchParams.get('material') || ''

  const [materials, setMaterials] = useState<Material[]>([])
  const [finishings, setFinishings] = useState<Finishing[]>([])
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo | null>(null)
  const [selectedMaterialId, setSelectedMaterialId] = useState(preselectedMaterialId)

  // Size inputs (area-based)
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  // Quantity (unit-based)
  const [quantity, setQuantity] = useState('')
  // Finishing
  const [selectedFinishings, setSelectedFinishings] = useState<string[]>([])
  // Delivery
  const [deliveryOption, setDeliveryOption] = useState<'pickup' | 'delivery'>('pickup')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  // Customer
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [artworkFile, setArtworkFile] = useState<File | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState<{ orderNumber: string; total: number } | null>(null)
  const [error, setError] = useState('')

  // Load data
  useEffect(() => {
    fetch(`/api/materials?businessId=${businessId}`)
      .then((r) => r.json())
      .then((data: Material[]) => {
        setMaterials(data.filter((m) => m.active !== false))
      })
    fetch(`/api/business/${businessId}`)
      .then((r) => r.json())
      .then(setBusinessInfo)
  }, [businessId])

  // Load finishings when material changes
  useEffect(() => {
    if (!selectedMaterialId) { setFinishings([]); return }
    fetch(`/api/materials/${selectedMaterialId}/finishings`)
      .then((r) => r.json())
      .then(setFinishings)
    setSelectedFinishings([])
    setWidth('')
    setHeight('')
    setQuantity('')
  }, [selectedMaterialId])

  const material = materials.find((m) => m.id === selectedMaterialId)
  const spec = material?.specifications
  const isAreaBased = spec?.pricingMode === 'area_based'
  const unitPrice = parseFloat(spec?.unitPrice ?? material?.basePrice ?? '0')
  const unitLabel = spec?.unit === 'sqft' ? 'ft' : spec?.unit === 'sqinch' ? 'in' : 'pcs'
  const currency = businessInfo?.settings?.currency || 'GHC'
  const taxRate = parseFloat(businessInfo?.settings?.taxRate || '0') / 100
  const deliveryFee = deliveryOption === 'delivery' ? parseFloat(businessInfo?.settings?.deliveryFeeFixed || '0') : 0
  const minQty = material?.minimumQuantity ?? 1

  // Live price calculation
  const area = isAreaBased ? parseFloat(width || '0') * parseFloat(height || '0') : 0
  const qty = isAreaBased ? 1 : parseFloat(quantity || '0')
  const baseTotal = isAreaBased ? area * unitPrice : qty * unitPrice
  const finishingTotal = finishings
    .filter((f) => selectedFinishings.includes(f.id))
    .reduce((sum, f) => sum + parseFloat(f.price), 0)
  const subtotal = baseTotal + finishingTotal + deliveryFee
  const taxAmount = subtotal * taxRate
  const total = subtotal + taxAmount

  const toggleFinishing = (id: string) =>
    setSelectedFinishings((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id])

  const isValid = () => {
    if (!selectedMaterialId || !name || !email || !phone) return false
    if (isAreaBased) return parseFloat(width) > 0 && parseFloat(height) > 0
    return parseFloat(quantity) >= minQty
  }

  const handleSubmit = async () => {
    if (!isValid()) { setError('Please fill in all required fields'); return }
    setSubmitting(true)
    setError('')

    try {
      let artworkUrl = null
      if (artworkFile) {
        const fd = new FormData()
        fd.append('file', artworkFile)
        const up = await fetch('/api/upload', { method: 'POST', body: fd })
        if (up.ok) artworkUrl = (await up.json()).url
      }

      const orderRes = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          materialId: selectedMaterialId,
          sizeId: null,
          customSize: isAreaBased ? { width, height, unit: spec?.unit } : null,
          quantity: isAreaBased ? 1 : parseInt(quantity),
          servicesSelected: { print: true },
          totalPrice: total,
          deliveryOption,
          deliveryAddress: deliveryOption === 'delivery' ? deliveryAddress : null,
          artworkUrl,
          specialInstructions: notes,
          finishingIds: selectedFinishings,
        }),
      })

      if (!orderRes.ok) throw new Error((await orderRes.json()).error || 'Failed to create order')
      const { order } = await orderRes.json()

      // Send WhatsApp notification
      const waNumber = businessInfo?.settings?.whatsappNumber || businessInfo?.business?.phone
      if (waNumber) {
        const finishingNames = finishings.filter((f) => selectedFinishings.includes(f.id)).map((f) => f.name).join(', ')
        const sizeText = isAreaBased ? `${width} × ${height} ${unitLabel}` : `${quantity} pcs`
        const msg = `🎉 *New Order - ${order.orderNumber}*\n\n👤 *Customer:* ${name}\n📞 ${phone} | 📧 ${email}\n\n🖨️ *Product:* ${material?.name}\n📐 *Size/Qty:* ${sizeText}\n${finishingNames ? `✨ *Finishing:* ${finishingNames}\n` : ''}🚚 *Delivery:* ${deliveryOption === 'delivery' ? `Delivery to ${deliveryAddress}` : 'Pickup'}\n${notes ? `📝 *Notes:* ${notes}\n` : ''}\n💰 *Total: ${currency} ${total.toFixed(2)}*\n\n📱 Track: ${window.location.origin}/${businessId}/track/${order.orderNumber}`
        window.open(`https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank')
      }

      setSubmitted({ orderNumber: order.orderNumber, total })
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Success screen
  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="p-8 max-w-md w-full text-center space-y-4">
          <div className="text-6xl">🎉</div>
          <h1 className="text-2xl font-bold">Order Placed!</h1>
          <p className="text-muted-foreground">Your order has been received. We'll be in touch shortly.</p>
          <div className="p-4 bg-primary/10 rounded-lg">
            <p className="text-xs text-muted-foreground">Order Number</p>
            <p className="text-xl font-bold text-primary">{submitted.orderNumber}</p>
            <p className="text-sm text-muted-foreground mt-1">Total: {currency} {submitted.total.toFixed(2)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link href={`/${businessId}/track/${submitted.orderNumber}`}>
              <Button variant="outline" className="w-full">Track Order</Button>
            </Link>
            <Link href={`/${businessId}`}>
              <Button className="w-full bg-gradient-to-r from-primary to-accent">Back to Store</Button>
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
          <Link href={`/${businessId}`} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
            ← Back to Store
          </Link>
          <span className="font-semibold">{businessInfo?.business?.name || '...'}</span>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Get a Quote & Place Order</h1>
          <p className="text-muted-foreground mt-1">Select a product, enter your size, and see your price instantly.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Left: Form */}
          <div className="space-y-6">

            {/* Step 1: Product */}
            <Card className="p-5 space-y-4">
              <h2 className="font-semibold text-lg">1. Select Product</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {materials.map((m) => {
                  const s = m.specifications
                  const isArea = s?.pricingMode === 'area_based'
                  const uPrice = parseFloat(s?.unitPrice ?? m.basePrice ?? '0')
                  const uLabel = s?.unit === 'sqft' ? 'sq ft' : s?.unit === 'sqinch' ? 'sq in' : 'piece'
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMaterialId(m.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-all ${
                        selectedMaterialId === m.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/40'
                      }`}
                    >
                      <p className="font-semibold text-sm">{m.name}</p>
                      <p className="text-xs text-muted-foreground capitalize mt-0.5">{m.category.replace(/-/g, ' ')}</p>
                      <p className="text-primary font-bold mt-2">
                        {currency} {uPrice.toFixed(2)}
                        <span className="text-xs font-normal text-muted-foreground"> / {uLabel}</span>
                      </p>
                    </button>
                  )
                })}
                {materials.length === 0 && (
                  <p className="text-sm text-muted-foreground col-span-2">No products available yet.</p>
                )}
              </div>
            </Card>

            {/* Step 2: Size / Quantity */}
            {material && (
              <Card className="p-5 space-y-4">
                <h2 className="font-semibold text-lg">2. {isAreaBased ? 'Enter Your Size' : 'Enter Quantity'}</h2>

                {isAreaBased ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg text-sm text-muted-foreground">
                      Price = Width × Height × <strong className="text-foreground">{currency} {unitPrice.toFixed(2)}</strong> per {spec?.unit === 'sqft' ? 'sq ft' : 'sq inch'}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Width ({unitLabel}) *</Label>
                        <Input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={width}
                          onChange={(e) => setWidth(e.target.value)}
                          placeholder="e.g. 4"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Height ({unitLabel}) *</Label>
                        <Input
                          type="number"
                          min="0.1"
                          step="0.1"
                          value={height}
                          onChange={(e) => setHeight(e.target.value)}
                          placeholder="e.g. 6"
                          className="mt-1"
                        />
                      </div>
                    </div>
                    {width && height && parseFloat(width) > 0 && parseFloat(height) > 0 && (
                      <p className="text-sm text-muted-foreground">
                        Area: <strong>{(parseFloat(width) * parseFloat(height)).toFixed(2)} {spec?.unit === 'sqft' ? 'sq ft' : 'sq in'}</strong>
                        {' '}→ Base price: <strong className="text-primary">{currency} {(parseFloat(width) * parseFloat(height) * unitPrice).toFixed(2)}</strong>
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-green-500/5 border border-green-500/20 rounded-lg text-sm text-muted-foreground">
                      Price = Quantity × <strong className="text-foreground">{currency} {unitPrice.toFixed(2)}</strong> per piece
                      {minQty > 1 && <span className="ml-2 text-amber-600">(min {minQty} pcs)</span>}
                    </div>
                    <div>
                      <Label>Quantity (pieces) *</Label>
                      <Input
                        type="number"
                        min={minQty}
                        step="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        placeholder={`min ${minQty}`}
                        className="mt-1"
                      />
                    </div>
                    {quantity && parseFloat(quantity) > 0 && (
                      <p className="text-sm text-muted-foreground">
                        {quantity} pcs → Base price: <strong className="text-primary">{currency} {(parseFloat(quantity) * unitPrice).toFixed(2)}</strong>
                      </p>
                    )}
                  </div>
                )}

                {/* Finishing options */}
                {finishings.length > 0 && (
                  <div className="pt-2 border-t space-y-2">
                    <Label>Additional Services (optional)</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                      {finishings.map((f) => (
                        <label
                          key={f.id}
                          className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedFinishings.includes(f.id)
                              ? 'border-accent bg-accent/5'
                              : 'border-border hover:border-accent/40'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedFinishings.includes(f.id)}
                            onChange={() => toggleFinishing(f.id)}
                            className="hidden"
                          />
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                            selectedFinishings.includes(f.id) ? 'bg-accent border-accent' : 'border-muted-foreground'
                          }`}>
                            {selectedFinishings.includes(f.id) && <span className="text-white text-xs">✓</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{f.name}</p>
                            {f.description && <p className="text-xs text-muted-foreground truncate">{f.description}</p>}
                          </div>
                          <span className="text-sm font-semibold text-accent shrink-0">+{currency} {parseFloat(f.price).toFixed(2)}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delivery */}
                <div className="pt-2 border-t space-y-3">
                  <Label>Delivery Option</Label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['pickup', 'delivery'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDeliveryOption(opt)}
                        className={`p-3 rounded-lg border-2 text-sm font-medium transition-all ${
                          deliveryOption === opt ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                        }`}
                      >
                        {opt === 'pickup' ? '🏪 Pickup' : '🚚 Delivery'}
                        {opt === 'delivery' && deliveryFee > 0 && (
                          <span className="block text-xs text-muted-foreground mt-0.5">+{currency} {deliveryFee.toFixed(2)}</span>
                        )}
                      </button>
                    ))}
                  </div>
                  {deliveryOption === 'delivery' && (
                    <div>
                      <Label>Delivery Address *</Label>
                      <Input
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Enter your delivery address"
                        className="mt-1"
                      />
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Step 3: Your Details */}
            {material && (
              <Card className="p-5 space-y-4">
                <h2 className="font-semibold text-lg">3. Your Details</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label>Full Name *</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className="mt-1" />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="mt-1" />
                  </div>
                  <div>
                    <Label>Phone *</Label>
                    <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 000 000 000" className="mt-1" />
                  </div>
                </div>

                {/* Artwork upload */}
                <div>
                  <Label>Upload Artwork <span className="text-muted-foreground font-normal">(optional — AI, PSD, PDF, PNG, SVG)</span></Label>
                  <label
                    htmlFor="artwork"
                    className={`mt-1 flex flex-col items-center justify-center gap-2 p-6 border-2 border-dashed rounded-lg cursor-pointer transition-all ${
                      artworkFile ? 'border-green-500/50 bg-green-500/5' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {artworkFile ? (
                      <>
                        <span className="text-3xl">✅</span>
                        <span className="text-sm font-medium text-green-600">{artworkFile.name}</span>
                        <span className="text-xs text-muted-foreground">{(artworkFile.size / 1024 / 1024).toFixed(2)} MB — click to change</span>
                      </>
                    ) : (
                      <>
                        <span className="text-3xl">📤</span>
                        <span className="text-sm text-muted-foreground">Click to upload your design file</span>
                      </>
                    )}
                    <input id="artwork" type="file" className="hidden" accept=".ai,.psd,.pdf,.png,.jpg,.jpeg,.svg,.zip" onChange={(e) => setArtworkFile(e.target.files?.[0] || null)} />
                  </label>
                </div>

                {/* Notes */}
                <div>
                  <Label>Special Instructions <span className="text-muted-foreground font-normal">(optional)</span></Label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any special requirements, colors, finishing details..."
                    className="mt-1 w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-none"
                  />
                </div>
              </Card>
            )}
          </div>

          {/* Right: Live Quote */}
          <div>
            <Card className="p-5 sticky top-24 space-y-4">
              <h2 className="font-semibold text-lg">💰 Your Quote</h2>

              {!material ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <div className="text-4xl mb-3">🖨️</div>
                  Select a product to see your quote
                </div>
              ) : (
                <>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{material.name}</span>
                    </div>

                    {isAreaBased && width && height && parseFloat(width) > 0 && parseFloat(height) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {width} × {height} {unitLabel} × {currency} {unitPrice.toFixed(2)}
                        </span>
                        <span>{currency} {baseTotal.toFixed(2)}</span>
                      </div>
                    )}

                    {!isAreaBased && quantity && parseFloat(quantity) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          {quantity} pcs × {currency} {unitPrice.toFixed(2)}
                        </span>
                        <span>{currency} {baseTotal.toFixed(2)}</span>
                      </div>
                    )}

                    {finishings.filter((f) => selectedFinishings.includes(f.id)).map((f) => (
                      <div key={f.id} className="flex justify-between">
                        <span className="text-muted-foreground">{f.name}</span>
                        <span>+{currency} {parseFloat(f.price).toFixed(2)}</span>
                      </div>
                    ))}

                    {deliveryFee > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Delivery</span>
                        <span>+{currency} {deliveryFee.toFixed(2)}</span>
                      </div>
                    )}

                    {taxAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Tax ({businessInfo?.settings?.taxRate}%)</span>
                        <span>+{currency} {taxAmount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-2xl font-bold text-primary">
                        {total > 0 ? `${currency} ${total.toFixed(2)}` : '—'}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
                      {error}
                    </div>
                  )}

                  {/* Checklist */}
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <div>{selectedMaterialId ? '✅' : '⬜'} Product selected</div>
                    <div>{isAreaBased ? (parseFloat(width) > 0 && parseFloat(height) > 0 ? '✅' : '⬜') : (parseFloat(quantity) >= minQty ? '✅' : '⬜')} {isAreaBased ? 'Size entered' : `Quantity (min ${minQty})`}</div>
                    <div>{name && email && phone ? '✅' : '⬜'} Your details</div>
                    {deliveryOption === 'delivery' && <div>{deliveryAddress ? '✅' : '⬜'} Delivery address</div>}
                  </div>

                  <Button
                    onClick={handleSubmit}
                    disabled={!isValid() || submitting || total <= 0}
                    className="w-full bg-gradient-to-r from-primary to-accent"
                  >
                    {submitting ? 'Placing Order...' : isValid() && total > 0 ? `Place Order — ${currency} ${total.toFixed(2)}` : 'Complete Form to Order'}
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    After placing, you'll receive a WhatsApp confirmation
                  </p>
                </>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
