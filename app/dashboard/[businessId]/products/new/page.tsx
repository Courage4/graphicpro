'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

const CATEGORIES = [
  'business-cards',
  'flyers',
  'brochures',
  'banners',
  'posters',
  'stickers',
  'letterheads',
  'booklets',
  'invitations',
  'labels',
  'other',
]

const MATERIAL_TYPES = [
  'Paper (Standard)',
  'Card Stock',
  'Glossy Paper',
  'Matte Paper',
  'Vinyl',
  'Fabric',
  'Canvas',
  'PVC',
  'Acrylic',
  'Metal',
  'Wood',
  'Other',
]

export default function NewProductPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const router = useRouter()
  const [businessId, setBusinessId] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Material details
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [materialType, setMaterialType] = useState('')
  const [description, setDescription] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [designPrice, setDesignPrice] = useState('')
  const [printPrice, setPrintPrice] = useState('')
  const [cutPrice, setCutPrice] = useState('')
  const [minimumQuantity, setMinimumQuantity] = useState('1')
  const [maximumQuantity, setMaximumQuantity] = useState('')
  
  // Show cut option only for stickers and banners
  const showCutOption = category === 'stickers' || category === 'banners'
  
  // Sizes
  const [sizes, setSizes] = useState<Array<{
    name: string
    width: string
    height: string
    unit: string
    priceMultiplier: string
  }>>([
    { name: '', width: '', height: '', unit: 'inches', priceMultiplier: '1.0' }
  ])

  // Finishing options
  const [finishings, setFinishings] = useState<Array<{
    name: string
    description: string
    price: string
  }>>([
    { name: '', description: '', price: '' }
  ])

  useEffect(() => {
    params.then(({ businessId: id }) => setBusinessId(id))
  }, [params])

  const addSize = () => {
    setSizes([...sizes, { name: '', width: '', height: '', unit: 'inches', priceMultiplier: '1.0' }])
  }

  const removeSize = (index: number) => {
    setSizes(sizes.filter((_, i) => i !== index))
  }

  const updateSize = (index: number, field: string, value: string) => {
    const newSizes = [...sizes]
    newSizes[index] = { ...newSizes[index], [field]: value }
    setSizes(newSizes)
  }

  const addFinishing = () => {
    setFinishings([...finishings, { name: '', description: '', price: '' }])
  }

  const removeFinishing = (index: number) => {
    setFinishings(finishings.filter((_, i) => i !== index))
  }

  const updateFinishing = (index: number, field: string, value: string) => {
    const newFinishings = [...finishings]
    newFinishings[index] = { ...newFinishings[index], [field]: value }
    setFinishings(newFinishings)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Validate
      if (!name || !category || !materialType || !minimumQuantity) {
        throw new Error('Please fill in all required fields')
      }

      // Validate required pricing fields
      if (!designPrice || !printPrice) {
        throw new Error('Please set prices for Design and Print services')
      }
      
      // Check if cut category needs cut pricing
      const needsCutPricing = category === 'stickers' || category === 'banners'
      if (needsCutPricing && !cutPrice) {
        throw new Error('For stickers/banners, please also set price for Cut service')
      }

      // Filter out empty sizes and finishings
      const validSizes = sizes.filter(s => s.name && s.width && s.height)
      const validFinishings = finishings.filter(f => f.name && f.price)

      if (validSizes.length === 0) {
        throw new Error('Please add at least one size')
      }

      // Create material
      const materialRes = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          name,
          category,
          materialType,
          description,
          basePrice: basePrice || '0',
          designPrice: designPrice || null,
          printPrice: printPrice || null,
          cutPrice: cutPrice || null,
          minimumQuantity: parseInt(minimumQuantity),
          maximumQuantity: maximumQuantity ? parseInt(maximumQuantity) : null,
          sizes: validSizes,
          finishings: validFinishings,
        }),
      })

      if (!materialRes.ok) {
        const data = await materialRes.json()
        throw new Error(data.error || 'Failed to create product')
      }

      // Success - redirect to products page
      router.push(`/dashboard/${businessId}/products`)
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 px-4 sm:px-0">
        <Link href={`/dashboard/${businessId}/products`}>
          <Button variant="ghost" size="sm" className="text-sm">← Back</Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold">Add New Product</h1>
          <p className="text-sm text-muted-foreground mt-1">Create a new print material for your catalog</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        {error && (
          <div className="mx-4 sm:mx-0 p-3 sm:p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Basic Information */}
        <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">📦</span>
            Basic Information
          </h2>
          
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label htmlFor="name" className="text-sm">Product Name *</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Premium Business Cards"
                className="mt-2"
                required
              />
            </div>

            <div>
              <Label htmlFor="category" className="text-sm">Category *</Label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                required
              >
                <option value="">Select category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="materialType" className="text-sm">Material Type *</Label>
              <select
                id="materialType"
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                required
              >
                <option value="">Select material</option>
                {MATERIAL_TYPES.map((mat) => (
                  <option key={mat} value={mat}>{mat}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="description" className="text-sm">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your product..."
                className="mt-2 w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm"
              />
            </div>
          </div>
        </Card>

        {/* Pricing */}
        <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
            <span className="text-xl sm:text-2xl">💰</span>
            Service Pricing
          </h2>
          
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Set individual prices for each service. Customers can select multiple services.
            </p>

            <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-3">
              <div className="p-4 border-2 border-primary/30 rounded-lg bg-primary/5">
                <Label htmlFor="designPrice" className="text-sm font-semibold">🎨 Design Service Price *</Label>
                <Input
                  id="designPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={designPrice}
                  onChange={(e) => setDesignPrice(e.target.value)}
                  placeholder="50.00"
                  className="mt-2"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Per design/artwork</p>
              </div>

              <div className="p-4 border-2 border-accent/30 rounded-lg bg-accent/5">
                <Label htmlFor="printPrice" className="text-sm font-semibold">🖨️ Print Service Price *</Label>
                <Input
                  id="printPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={printPrice}
                  onChange={(e) => setPrintPrice(e.target.value)}
                  placeholder="80.00"
                  className="mt-2"
                  required
                />
                <p className="text-xs text-muted-foreground mt-1">Base printing cost</p>
              </div>

              {showCutOption && (
                <div className="p-4 border-2 border-cyan-500/30 rounded-lg bg-cyan-500/5">
                  <Label htmlFor="cutPrice" className="text-sm font-semibold">✂️ Cut Service Price *</Label>
                  <Input
                    id="cutPrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={cutPrice}
                    onChange={(e) => setCutPrice(e.target.value)}
                    placeholder="30.00"
                    className="mt-2"
                    required={showCutOption}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Precision cutting</p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t">
              <h3 className="text-sm font-semibold mb-4">Quantity Settings</h3>
              <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3">
                <div>
                  <Label htmlFor="basePrice" className="text-sm">Legacy Base Price</Label>
                  <Input
                    id="basePrice"
                    type="number"
                    step="0.01"
                    min="0"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="100.00"
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">For backward compatibility</p>
                </div>

                <div>
                  <Label htmlFor="minimumQuantity" className="text-sm">Minimum Quantity *</Label>
                  <Input
                    id="minimumQuantity"
                    type="number"
                    min="1"
                    value={minimumQuantity}
                    onChange={(e) => setMinimumQuantity(e.target.value)}
                    className="mt-2"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="maximumQuantity" className="text-sm">Maximum Quantity</Label>
                  <Input
                    id="maximumQuantity"
                    type="number"
                    min="1"
                    value={maximumQuantity}
                    onChange={(e) => setMaximumQuantity(e.target.value)}
                    placeholder="Optional"
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Sizes */}
        <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
              <span className="text-xl sm:text-2xl">📏</span>
              <span className="hidden sm:inline">Available Sizes</span>
              <span className="sm:hidden">Sizes</span>
            </h2>
            <Button type="button" onClick={addSize} variant="outline" size="sm" className="text-sm">
              + Add
            </Button>
          </div>

          <div className="space-y-4">
            {sizes.map((size, index) => (
              <div key={index} className="p-3 sm:p-4 border rounded-lg bg-muted/30">
                <div className="grid gap-3 sm:gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
                  <div className="col-span-2 sm:col-span-3 md:col-span-2">
                    <Label className="text-xs sm:text-sm">Size Name *</Label>
                    <Input
                      value={size.name}
                      onChange={(e) => updateSize(index, 'name', e.target.value)}
                      placeholder="e.g., Standard"
                      className="mt-2 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Width *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={size.width}
                      onChange={(e) => updateSize(index, 'width', e.target.value)}
                      placeholder="8.5"
                      className="mt-2 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Height *</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={size.height}
                      onChange={(e) => updateSize(index, 'height', e.target.value)}
                      placeholder="11"
                      className="mt-2 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Unit</Label>
                    <select
                      value={size.unit}
                      onChange={(e) => updateSize(index, 'unit', e.target.value)}
                      className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
                    >
                      <option value="inches">Inches</option>
                      <option value="cm">CM</option>
                      <option value="mm">MM</option>
                    </select>
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Multiplier</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={size.priceMultiplier}
                      onChange={(e) => updateSize(index, 'priceMultiplier', e.target.value)}
                      className="mt-2 text-sm"
                    />
                  </div>
                </div>

                {sizes.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeSize(index)}
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-destructive hover:text-destructive text-xs sm:text-sm"
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Finishing Options */}
        <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold flex items-center gap-2">
              <span className="text-xl sm:text-2xl">✨</span>
              <span className="hidden sm:inline">Finishing Options</span>
              <span className="sm:hidden">Finishing</span>
            </h2>
            <Button type="button" onClick={addFinishing} variant="outline" size="sm" className="text-sm">
              + Add
            </Button>
          </div>

          <div className="space-y-4">
            {finishings.map((finishing, index) => (
              <div key={index} className="p-3 sm:p-4 border rounded-lg bg-muted/30">
                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
                  <div>
                    <Label className="text-xs sm:text-sm">Name</Label>
                    <Input
                      value={finishing.name}
                      onChange={(e) => updateFinishing(index, 'name', e.target.value)}
                      placeholder="e.g., Lamination"
                      className="mt-2 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Description</Label>
                    <Input
                      value={finishing.description}
                      onChange={(e) => updateFinishing(index, 'description', e.target.value)}
                      placeholder="Glossy lamination"
                      className="mt-2 text-sm"
                    />
                  </div>

                  <div>
                    <Label className="text-xs sm:text-sm">Additional Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={finishing.price}
                      onChange={(e) => updateFinishing(index, 'price', e.target.value)}
                      placeholder="50.00"
                      className="mt-2 text-sm"
                    />
                  </div>
                </div>

                {finishings.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => removeFinishing(index)}
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-destructive hover:text-destructive text-xs sm:text-sm"
                  >
                    Remove
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mx-4 sm:mx-0">
          <Link href={`/dashboard/${businessId}/products`} className="flex-1">
            <Button type="button" variant="outline" className="w-full" disabled={loading}>
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            className="flex-1 bg-gradient-to-r from-primary to-accent"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  )
}
