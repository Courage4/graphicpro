'use client'

import { use, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface Material {
  id: string
  name: string
  category: string
  basePrice: string
  designPrice: string | null
  printPrice: string | null
  cutPrice: string | null
  minimumQuantity: number
  maximumQuantity: number | null
}

interface Size {
  id: string
  name: string
  width: string
  height: string
}

interface Finishing {
  id: string
  name: string
  price: string
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = use(params)
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [calculating, setCalculating] = useState(false)

  // Data
  const [materials, setMaterials] = useState<Material[]>([])
  const [sizes, setSizes] = useState<Size[]>([])
  const [finishings, setFinishings] = useState<Finishing[]>([])
  const [currency, setCurrency] = useState('GHS')
  const [currencySymbol, setCurrencySymbol] = useState('₵')
  
  // Selections
  const [servicesSelected, setServicesSelected] = useState({
    design: false,
    print: false,
    cut: false,
  })
  const [selectedMaterial, setSelectedMaterial] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedFinishing, setSelectedFinishing] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(100)
  const [expressDelivery, setExpressDelivery] = useState(false)
  const [deliveryOption, setDeliveryOption] = useState<string>('pickup')
  
  // Customer
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  
  // Pricing
  const [pricing, setPricing] = useState<any>(null)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    if (businessId) {
      loadMaterials(businessId)
      loadBusinessSettings(businessId)
    }
  }, [businessId])

  useEffect(() => {
    if (selectedMaterial) {
      loadSizes(selectedMaterial)
      loadFinishings(selectedMaterial)
      // Reset pricing when material changes
      setPricing(null)
      
      // Reset services
      setServicesSelected({ design: false, print: false, cut: false })
    }
  }, [selectedMaterial, materials])

  // Check if form is complete
  const isFormComplete = () => {
    const basicComplete = (
      selectedMaterial &&
      selectedSize &&
      quantity > 0 &&
      customerName.trim() !== '' &&
      customerEmail.trim() !== '' &&
      customerPhone.trim() !== '' &&
      (servicesSelected.design || servicesSelected.print || servicesSelected.cut) // At least one service
    )
    
    // If print or cut is selected, artwork is required (unless design is also selected)
    if ((servicesSelected.print || servicesSelected.cut) && !servicesSelected.design) {
      return basicComplete && uploadedFile !== null
    }
    
    return basicComplete
  }

  // Calculate price only when "Get Quote" button is clicked
  const handleCalculatePrice = async () => {
    if (!isFormComplete()) {
      setError('Please complete all fields before getting a quote')
      return
    }

    // Get the material to check pricing
    const material = materials.find(m => m.id === selectedMaterial)
    if (!material) {
      setError('Selected product not found')
      return
    }

    // Calculate total service price
    let servicePrice = 0
    if (servicesSelected.design && material.designPrice) {
      servicePrice += parseFloat(material.designPrice)
    }
    if (servicesSelected.print && material.printPrice) {
      servicePrice += parseFloat(material.printPrice)
    }
    if (servicesSelected.cut && material.cutPrice) {
      servicePrice += parseFloat(material.cutPrice)
    }

    if (servicePrice === 0) {
      setError('Selected services do not have pricing set')
      return
    }

    setError('')
    setCalculating(true)
    
    try {
      const res = await fetch('/api/pricing/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          materialId: selectedMaterial,
          sizeId: selectedSize,
          finishingIds: selectedFinishing ? [selectedFinishing] : [],
          quantity,
          isExpress: expressDelivery,
          deliveryRequired: deliveryOption === 'delivery',
          servicesSelected, // Pass services for tracking
          overrideBasePrice: servicePrice.toString(), // Use combined service price
        }),
      })
      
      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || 'Failed to calculate price')
      }
      
      const data = await res.json()
      setPricing(data.calculation)
    } catch (err: any) {
      console.error('Calculate price error:', err)
      setError(err.message || 'Failed to calculate price')
    } finally {
      setCalculating(false)
    }
  }

  const loadMaterials = async (id: string) => {
    const res = await fetch(`/api/materials?businessId=${id}`)
    if (res.ok) setMaterials(await res.json())
  }

  const loadBusinessSettings = async (id: string) => {
    try {
      const res = await fetch(`/api/business/${id}`)
      if (res.ok) {
        const data = await res.json()
        const curr = data.settings?.currency || 'GHS'
        setCurrency(curr)
        setCurrencySymbol(curr) // Use currency code instead of symbol
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }

  const loadSizes = async (materialId: string) => {
    const res = await fetch(`/api/materials/${materialId}/sizes`)
    if (res.ok) setSizes(await res.json())
  }

  const loadFinishings = async (materialId: string) => {
    const res = await fetch(`/api/materials/${materialId}/finishings`)
    if (res.ok) setFinishings(await res.json())
  }

  const handleSubmit = async () => {
    if (!pricing) {
      setError('Please calculate price first')
      return
    }

    if (!customerName || !customerEmail) {
      setError('Please enter customer details')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Upload artwork if exists
      let artworkUrl = null
      if (uploadedFile) {
        const formData = new FormData()
        formData.append('file', uploadedFile)
        
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })
        
        if (!uploadRes.ok) {
          throw new Error('Failed to upload artwork')
        }
        
        const uploadData = await uploadRes.json()
        artworkUrl = uploadData.url
      }

      // Create order
      const orderRes = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          customerName,
          customerEmail,
          customerPhone,
          materialId: selectedMaterial,
          sizeId: selectedSize,
          finishingIds: selectedFinishing ? [selectedFinishing] : [],
          quantity,
          servicesSelected,
          totalPrice: pricing.total,
          deliveryOption,
          artworkUrl,
          expressDelivery,
        }),
      })

      if (!orderRes.ok) {
        const errorData = await orderRes.json()
        throw new Error(errorData.error || 'Failed to create order')
      }

      const orderData = await orderRes.json()

      // Get material name and size name for WhatsApp message
      const materialName = materials.find(m => m.id === selectedMaterial)?.name || 'Product'
      const sizeName = sizes.find(s => s.id === selectedSize)?.name || 'Size'
      
      // Build services list
      const services = []
      if (servicesSelected.design) services.push('Design')
      if (servicesSelected.print) services.push('Print')
      if (servicesSelected.cut) services.push('Cut')
      const servicesText = services.join(' + ')

      // Create WhatsApp message
      const message = `🎉 *New Order Placed!*

📦 *Order Number:* ${orderData.order.orderNumber}

👤 *Customer Details:*
• Name: ${customerName}
• Email: ${customerEmail}
• Phone: ${customerPhone}

🖨️ *Order Details:*
• Product: ${materialName}
• Size: ${sizeName}
• Quantity: ${quantity}
• Services: ${servicesText}
${selectedFinishing ? `• Finishing: ${finishings.find(f => f.id === selectedFinishing)?.name || 'Yes'}` : ''}

💰 *Pricing:*
• Subtotal: ${currencySymbol}${pricing.subtotal.toFixed(2)}
${pricing.taxAmount > 0 ? `• Tax: ${currencySymbol}${pricing.taxAmount.toFixed(2)}` : ''}
${pricing.deliveryFee > 0 ? `• Delivery: ${currencySymbol}${pricing.deliveryFee.toFixed(2)}` : ''}
${pricing.expressFee > 0 ? `• Express: ${currencySymbol}${pricing.expressFee.toFixed(2)}` : ''}
• *Total: ${currencySymbol}${pricing.total.toFixed(2)}*

🚚 *Delivery:* ${deliveryOption === 'delivery' ? 'Delivery' : 'Pickup'}
${expressDelivery ? '⚡ Express Service' : ''}

📱 Track order: ${window.location.origin}/${businessId}/track/${orderData.order.orderNumber}?email=${encodeURIComponent(customerEmail)}

Thank you for your order! 🙏`

      // Get business WhatsApp number from API
      const businessRes = await fetch(`/api/business/${businessId}`)
      if (businessRes.ok) {
        const businessData = await businessRes.json()
        const whatsappNumber = businessData.settings?.whatsappNumber || businessData.business?.phone
        
        if (whatsappNumber) {
          // Clean phone number (remove non-digits)
          const cleanNumber = whatsappNumber.replace(/\D/g, '')
          
          // Encode message for URL
          const encodedMessage = encodeURIComponent(message)
          
          // Open WhatsApp
          const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodedMessage}`
          window.open(whatsappUrl, '_blank')
        }
      }

      // Show success message
      alert(`Order ${orderData.order.orderNumber} created successfully! Total: ${currencySymbol}${pricing.total.toFixed(2)}`)
      
      // Reset form
      setSelectedMaterial('')
      setSelectedSize('')
      setSelectedFinishing('')
      setQuantity(100)
      setServicesSelected({ design: false, print: false, cut: false })
      setCustomerName('')
      setCustomerEmail('')
      setCustomerPhone('')
      setUploadedFile(null)
      setPricing(null)
      setDeliveryOption('pickup')
      setExpressDelivery(false)
    } catch (err: any) {
      console.error('Order submission error:', err)
      setError(err.message || 'Failed to create order')
    } finally {
      setLoading(false)
    }
  }

  const material = materials.find((m) => m.id === selectedMaterial)

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <nav className="border-b border-[#2a2a35] bg-[#14141b] sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <Link href={`/${businessId}`} className="text-gray-400 hover:text-white">
            ← Back to Store
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Place New Order</h1>
          <p className="text-gray-400">Fill in the details below to create your print order and get a quote.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="space-y-6">
            {/* Configure Job */}
            <Card className="p-6 bg-[#14141b] border-[#2a2a35]">
              <h2 className="text-xl font-semibold mb-6">⚙️ Configure Job</h2>

              <div className="space-y-6">
                {/* Service Selection - Checkboxes */}
                <div>
                  <Label className="text-sm mb-3 block font-semibold">Select Services * (Choose at least one)</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label
                      className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        servicesSelected.design
                          ? 'border-primary bg-primary/10'
                          : 'border-[#2a2a35] hover:border-primary/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={servicesSelected.design}
                        onChange={(e) => setServicesSelected(prev => ({ ...prev, design: e.target.checked }))}
                        className="hidden"
                      />
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          servicesSelected.design ? 'bg-primary border-primary' : 'border-gray-500'
                        }`}>
                          {servicesSelected.design && <span className="text-white text-sm">✓</span>}
                        </div>
                        <div>
                          <div className="text-2xl">🎨</div>
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">Design</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {material?.designPrice ? `${currencySymbol}${material.designPrice}` : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </label>
                    
                    <label
                      className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        servicesSelected.print
                          ? 'border-accent bg-accent/10'
                          : 'border-[#2a2a35] hover:border-accent/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={servicesSelected.print}
                        onChange={(e) => setServicesSelected(prev => ({ ...prev, print: e.target.checked }))}
                        className="hidden"
                      />
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                          servicesSelected.print ? 'bg-accent border-accent' : 'border-gray-500'
                        }`}>
                          {servicesSelected.print && <span className="text-white text-sm">✓</span>}
                        </div>
                        <div>
                          <div className="text-2xl">🖨️</div>
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">Print</div>
                          <div className="text-xs text-gray-400 mt-1">
                            {material?.printPrice ? `${currencySymbol}${material.printPrice}` : 'N/A'}
                          </div>
                        </div>
                      </div>
                    </label>
                    
                    {material?.category === 'stickers' || material?.category === 'banners' ? (
                      <label
                        className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
                          servicesSelected.cut
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-[#2a2a35] hover:border-cyan-500/50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={servicesSelected.cut}
                          onChange={(e) => setServicesSelected(prev => ({ ...prev, cut: e.target.checked }))}
                          className="hidden"
                        />
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                            servicesSelected.cut ? 'bg-cyan-500 border-cyan-500' : 'border-gray-500'
                          }`}>
                            {servicesSelected.cut && <span className="text-white text-sm">✓</span>}
                          </div>
                          <div>
                            <div className="text-2xl">✂️</div>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-sm">Cut</div>
                            <div className="text-xs text-gray-400 mt-1">
                              {material?.cutPrice ? `${currencySymbol}${material.cutPrice}` : 'N/A'}
                            </div>
                          </div>
                        </div>
                      </label>
                    ) : (
                      <div className="p-4 rounded-lg border-2 border-[#2a2a35] opacity-50">
                        <div className="flex items-center gap-3">
                          <div className="w-5 h-5 rounded border-2 border-gray-600"></div>
                          <div>
                            <div className="text-2xl">✂️</div>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-sm">Cut</div>
                            <div className="text-xs text-gray-400 mt-1">Not available</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-sm mb-3 block">Print Product</Label>
                  <select
                    value={selectedMaterial}
                    onChange={(e) => setSelectedMaterial(e.target.value)}
                    className="w-full h-12 px-4 rounded-lg bg-[#1a1a24] border border-[#2a2a35] text-white"
                  >
                    <option value="">Select product...</option>
                    {materials.map((mat) => (
                      <option key={mat.id} value={mat.id}>{mat.name}</option>
                    ))}
                  </select>
                </div>

                {selectedMaterial && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm mb-3 block">Size</Label>
                        <select
                          value={selectedSize}
                          onChange={(e) => setSelectedSize(e.target.value)}
                          className="w-full h-12 px-4 rounded-lg bg-[#1a1a24] border border-[#2a2a35] text-white"
                        >
                          <option value="">Select size...</option>
                          {sizes.map((sz) => (
                            <option key={sz.id} value={sz.id}>
                              {sz.name} ({sz.width}×{sz.height})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <Label className="text-sm mb-3 block">
                          Quantity ({material?.minimumQuantity}-{material?.maximumQuantity || '10000'})
                        </Label>
                        <Input
                          type="number"
                          min={material?.minimumQuantity || 1}
                          value={quantity}
                          onChange={(e) => setQuantity(parseInt(e.target.value) || 0)}
                          className="h-12 bg-[#1a1a24] border-[#2a2a35] text-white"
                        />
                      </div>
                    </div>

                    {finishings.length > 0 && (
                      <div>
                        <Label className="text-sm mb-3 block">Finishing</Label>
                        <select
                          value={selectedFinishing}
                          onChange={(e) => setSelectedFinishing(e.target.value)}
                          className="w-full h-12 px-4 rounded-lg bg-[#1a1a24] border border-[#2a2a35] text-white"
                        >
                          <option value="">No finishing</option>
                          {finishings.map((fin) => (
                            <option key={fin.id} value={fin.id}>
                              {fin.name} (+{currencySymbol}{fin.price})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm mb-3 block">Delivery Option</Label>
                        <select
                          value={deliveryOption}
                          onChange={(e) => setDeliveryOption(e.target.value)}
                          className="w-full h-12 px-4 rounded-lg bg-[#1a1a24] border border-[#2a2a35] text-white"
                        >
                          <option value="pickup">Pickup</option>
                          <option value="delivery">Delivery</option>
                        </select>
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={expressDelivery}
                            onChange={(e) => setExpressDelivery(e.target.checked)}
                            className="w-5 h-5"
                          />
                          <span className="text-sm">
                            Express Service
                            <br />
                            <span className="text-xs text-gray-400">+₵20.00</span>
                          </span>
                        </label>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Customer & Artwork */}
            <Card className="p-6 bg-[#14141b] border-[#2a2a35]">
              <h2 className="text-xl font-semibold mb-6">👤 Customer & Artwork</h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div>
                  <Label className="text-sm mb-2 block">Name *</Label>
                  <Input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="John Doe"
                    className="h-12 bg-[#1a1a24] border-[#2a2a35] text-white"
                    required
                  />
                </div>
                <div>
                  <Label className="text-sm mb-2 block">Email *</Label>
                  <Input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="h-12 bg-[#1a1a24] border-[#2a2a35] text-white"
                    required
                  />
                </div>
                <div>
                  <Label className="text-sm mb-2 block">Phone *</Label>
                  <Input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+233 000 000 000"
                    className="h-12 bg-[#1a1a24] border-[#2a2a35] text-white"
                    required
                  />
                </div>
              </div>

              {/* Artwork Upload - Show if print or cut selected without design */}
              {(servicesSelected.print || servicesSelected.cut) && !servicesSelected.design && (
                <div>
                  <Label className="text-sm mb-2 block">
                    Upload Artwork (AI, PSD, PDF, PNG, SVG, ZIP) *
                  </Label>
                  <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer ${
                    uploadedFile 
                      ? 'border-green-500/50 bg-green-500/5' 
                      : 'border-[#2a2a35] hover:border-purple-500/50'
                  }`}>
                    <input
                      type="file"
                      id="artwork"
                      onChange={(e) => {
                        setUploadedFile(e.target.files?.[0] || null)
                        setError('') // Clear error when file is uploaded
                      }}
                      className="hidden"
                      accept=".ai,.psd,.pdf,.png,.jpg,.jpeg,.svg,.zip"
                    />
                    <label htmlFor="artwork" className="cursor-pointer">
                      {uploadedFile ? (
                        <div>
                          <div className="text-4xl mb-2">✅</div>
                          <p className="text-sm font-semibold text-green-400">📎 {uploadedFile.name}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                          <p className="text-xs text-purple-400 mt-2">Click to change file</p>
                        </div>
                      ) : (
                        <div>
                          <div className="text-5xl mb-3">📤</div>
                          <p className="text-sm text-gray-400">
                            Click to upload your artwork (ready for printing)
                          </p>
                          <p className="text-xs text-gray-500 mt-2">Supported: AI, PSD, PDF, PNG, SVG, ZIP</p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>
              )}

              {/* Info message about design service */}
              {servicesSelected.design && (
                <div className="p-4 bg-primary/10 border border-primary/30 rounded-lg">
                  <p className="text-sm text-primary">
                    ℹ️ With design service selected, our team will create the design for you. Artwork upload is optional.
                  </p>
                </div>
              )}

              {/* Info for cut service */}
              {servicesSelected.cut && (
                <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
                  <p className="text-sm text-cyan-300">
                    ✂️ Cutting service includes precision cutting for stickers and banners.
                  </p>
                </div>
              )}
            </Card>
          </div>

          {/* Quote Summary */}
          <div>
            <Card className="p-6 bg-[#14141b] border-[#2a2a35] sticky top-24">
              <h2 className="text-xl font-semibold mb-6">Order Summary</h2>

              {error && (
                <div className="mb-4 p-3 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
                  {error}
                </div>
              )}

              {!pricing && !calculating && (
                <div className="space-y-6">
                  <div className="text-center py-8 text-gray-400 text-sm">
                    <div className="text-5xl mb-4">📋</div>
                    <p className="mb-2">Complete the form to get your quote</p>
                    <div className="text-xs space-y-1 mt-4">
                      <div className="flex items-center gap-2 justify-center">
                        {(servicesSelected.design || servicesSelected.print || servicesSelected.cut) ? '✅' : '⬜'} Select at least one service
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        {selectedMaterial ? '✅' : '⬜'} Select product
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        {selectedSize ? '✅' : '⬜'} Choose size
                      </div>
                      <div className="flex items-center gap-2 justify-center">
                        {customerName && customerEmail && customerPhone ? '✅' : '⬜'} Fill customer details
                      </div>
                      {((servicesSelected.print || servicesSelected.cut) && !servicesSelected.design) && (
                        <div className="flex items-center gap-2 justify-center">
                          {uploadedFile ? '✅' : '⬜'} Upload artwork
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={handleCalculatePrice}
                    disabled={!isFormComplete()}
                    className="w-full h-12 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold"
                  >
                    {isFormComplete() ? '💰 Get Quote' : '📝 Complete Form First'}
                  </Button>
                </div>
              )}

              {calculating && (
                <div className="text-center py-8">
                  <div className="animate-spin text-5xl mb-4">⏳</div>
                  <p className="text-gray-400">Calculating your quote...</p>
                </div>
              )}

              {pricing && !calculating && (
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">
                      Base ({quantity} × {currencySymbol}{(pricing.quantityPrice / quantity).toFixed(2)})
                    </span>
                    <span>{currencySymbol}{pricing.quantityPrice.toFixed(2)}</span>
                  </div>

                  {pricing.finishingCost > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Finishing</span>
                      <span>{currencySymbol}{pricing.finishingCost.toFixed(2)}</span>
                    </div>
                  )}

                  {pricing.deliveryFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Delivery</span>
                      <span>{currencySymbol}{pricing.deliveryFee.toFixed(2)}</span>
                    </div>
                  )}

                  {pricing.expressFee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Express Service</span>
                      <span>{currencySymbol}{pricing.expressFee.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Subtotal</span>
                    <span className="font-semibold">
                      {currencySymbol}{pricing.subtotal.toFixed(2)}
                    </span>
                  </div>

                  {pricing.discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-green-400">
                      <span>Discount</span>
                      <span>-{currencySymbol}{pricing.discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  {pricing.taxAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-400">Tax</span>
                      <span>{currencySymbol}{pricing.taxAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="border-t border-[#2a2a35] pt-4 mt-4">
                    <div className="flex justify-between items-center mb-6">
                      <span className="font-semibold">Total</span>
                      <span className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                        {currencySymbol}{pricing.total.toFixed(2)}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <Button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full h-12 bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold"
                      >
                        {loading ? 'Creating Order...' : '🛒 Create Order'}
                      </Button>

                      <Button
                        onClick={() => setPricing(null)}
                        variant="outline"
                        className="w-full h-10 border-[#2a2a35] hover:bg-[#1a1a24] text-sm"
                      >
                        ← Modify Order
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
