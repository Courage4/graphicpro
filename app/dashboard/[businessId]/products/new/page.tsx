'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

const CATEGORIES = [
  { value: 'banners', label: 'Banners', icon: '🏳️', areaBased: true },
  { value: 'stickers', label: 'Stickers', icon: '🏷️', areaBased: true },
  { value: 'posters', label: 'Posters', icon: '🖼️', areaBased: true },
  { value: 'canvas', label: 'Canvas Prints', icon: '🎨', areaBased: true },
  { value: 'business-cards', label: 'Business Cards', icon: '💳', areaBased: false },
  { value: 'flyers', label: 'Flyers', icon: '📄', areaBased: false },
  { value: 'brochures', label: 'Brochures', icon: '📋', areaBased: false },
  { value: 'booklets', label: 'Booklets', icon: '📚', areaBased: false },
  { value: 'letterheads', label: 'Letterheads', icon: '📝', areaBased: false },
  { value: 'invitations', label: 'Invitations', icon: '💌', areaBased: false },
  { value: 'labels', label: 'Labels', icon: '🔖', areaBased: false },
  { value: 'other', label: 'Other', icon: '📦', areaBased: false },
]

export default function NewProductPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const router = useRouter()
  const [businessId, setBusinessId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [unitPrice, setUnitPrice] = useState('')
  const [unit, setUnit] = useState<'sqft' | 'sqinch'>('sqft')
  const [minimumQuantity, setMinimumQuantity] = useState('1')

  // Finishing options
  const [finishings, setFinishings] = useState<Array<{ name: string; price: string }>>([])

  useEffect(() => {
    params.then(({ businessId: id }) => setBusinessId(id))
  }, [params])

  const selectedCategory = CATEGORIES.find((c) => c.value === category)
  const isAreaBased = selectedCategory?.areaBased ?? false

  // Live price preview: width × height × unitPrice
  const [previewW, setPreviewW] = useState('2')
  const [previewH, setPreviewH] = useState('3')
  const previewArea = parseFloat(previewW || '0') * parseFloat(previewH || '0')
  const previewPrice = previewArea * parseFloat(unitPrice || '0')

  const addFinishing = () => setFinishings([...finishings, { name: '', price: '' }])
  const removeFinishing = (i: number) => setFinishings(finishings.filter((_, idx) => idx !== i))
  const updateFinishing = (i: number, field: 'name' | 'price', val: string) => {
    const updated = [...finishings]
    updated[i] = { ...updated[i], [field]: val }
    setFinishings(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (!name || !category) throw new Error('Product name and category are required')
      if (!unitPrice || parseFloat(unitPrice) <= 0) throw new Error('Please enter a valid unit price')

      const validFinishings = finishings.filter((f) => f.name && f.price)

      const res = await fetch('/api/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          name,
          category,
          materialType: category,
          description,
          basePrice: unitPrice,
          minimumQuantity: parseInt(minimumQuantity) || 1,
          specifications: {
            pricingMode: isAreaBased ? 'area_based' : 'unit_based',
            unitPrice,
            unit: isAreaBased ? unit : 'piece',
          },
          sizes: [],
          finishings: validFinishings.map((f) => ({ ...f, description: '' })),
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to create product')
      }

      router.push(`/dashboard/${businessId}/products`)
      router.refresh()
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center gap-4 px-4 sm:px-0">
        <Link href={`/dashboard/${businessId}/products`}>
          <Button variant="ghost" size="sm">← Back</Button>
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Add New Product</h1>
          <p className="text-sm text-muted-foreground mt-1">Set up a print product with its unit pricing</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="mx-4 sm:mx-0 p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Basic Info */}
        <Card className="mx-4 sm:mx-0 p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <span>📦</span> Product Details
          </h2>

          <div>
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Vinyl Banner Printing"
              className="mt-2"
              required
            />
          </div>

          <div>
            <Label>Category *</Label>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setCategory(cat.value)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-all ${
                    category === cat.value
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50 hover:bg-accent/30'
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of this product..."
              className="mt-2 w-full min-h-[72px] px-3 py-2 rounded-lg border border-input bg-background text-sm resize-none"
            />
          </div>
        </Card>

        {/* Pricing */}
        {category && (
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6 space-y-5">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <span>💰</span> Unit Pricing
            </h2>

            {isAreaBased ? (
              <>
                <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-lg text-sm text-muted-foreground">
                  <strong className="text-foreground">Area-based pricing</strong> — the customer enters their own
                  width &amp; height, and the price is calculated as:{' '}
                  <code className="bg-muted px-1 rounded">width × height × unit price</code>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="unitPrice">Unit Price *</Label>
                    <div className="mt-2 flex gap-2">
                      <Input
                        id="unitPrice"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(e.target.value)}
                        placeholder="3.00"
                        required
                      />
                      <select
                        value={unit}
                        onChange={(e) => setUnit(e.target.value as 'sqft' | 'sqinch')}
                        className="h-10 px-3 rounded-lg border border-input bg-background text-sm"
                      >
                        <option value="sqft">per sq ft</option>
                        <option value="sqinch">per sq inch</option>
                      </select>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      e.g. GHC 3.00 per sq ft means 1×1 ft = GHC 3.00
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="minimumQuantity">Minimum Quantity</Label>
                    <Input
                      id="minimumQuantity"
                      type="number"
                      min="1"
                      value={minimumQuantity}
                      onChange={(e) => setMinimumQuantity(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                </div>

                {/* Live price preview */}
                {unitPrice && parseFloat(unitPrice) > 0 && (
                  <div className="p-4 border-2 border-primary/30 rounded-lg bg-primary/5 space-y-3">
                    <p className="text-sm font-semibold">🧮 Price Preview</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={previewW}
                        onChange={(e) => setPreviewW(e.target.value)}
                        className="w-20 h-9 text-sm"
                      />
                      <span className="text-muted-foreground text-sm">×</span>
                      <Input
                        type="number"
                        min="0.1"
                        step="0.1"
                        value={previewH}
                        onChange={(e) => setPreviewH(e.target.value)}
                        className="w-20 h-9 text-sm"
                      />
                      <span className="text-sm text-muted-foreground">
                        {unit === 'sqft' ? 'ft' : 'in'} ={' '}
                        <strong className="text-primary text-base">
                          GHC {previewPrice.toFixed(2)}
                        </strong>
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {previewW} × {previewH} = {previewArea.toFixed(2)} {unit === 'sqft' ? 'sq ft' : 'sq in'} ×
                      GHC {parseFloat(unitPrice).toFixed(2)} = GHC {previewPrice.toFixed(2)}
                    </p>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-lg text-sm text-muted-foreground">
                  <strong className="text-foreground">Unit-based pricing</strong> — the customer enters a quantity,
                  and the price is calculated as:{' '}
                  <code className="bg-muted px-1 rounded">quantity × unit price</code>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="unitPrice">Price per Piece *</Label>
                    <div className="mt-2 flex items-center gap-2">
                      <Input
                        id="unitPrice"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(e.target.value)}
                        placeholder="0.50"
                        required
                      />
                      <span className="text-sm text-muted-foreground whitespace-nowrap">per piece</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      e.g. GHC 0.50 per piece — 100 pcs = GHC 50.00
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="minimumQuantity">Minimum Quantity</Label>
                    <Input
                      id="minimumQuantity"
                      type="number"
                      min="1"
                      value={minimumQuantity}
                      onChange={(e) => setMinimumQuantity(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                </div>

                {/* Live price preview */}
                {unitPrice && parseFloat(unitPrice) > 0 && (
                  <div className="p-4 border-2 border-primary/30 rounded-lg bg-primary/5 space-y-3">
                    <p className="text-sm font-semibold">🧮 Price Preview</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        value={previewW}
                        onChange={(e) => setPreviewW(e.target.value)}
                        className="w-24 h-9 text-sm"
                        placeholder="qty"
                      />
                      <span className="text-sm text-muted-foreground">
                        pcs ={' '}
                        <strong className="text-primary text-base">
                          GHC {(parseFloat(previewW || '0') * parseFloat(unitPrice)).toFixed(2)}
                        </strong>
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {previewW} × GHC {parseFloat(unitPrice).toFixed(2)} = GHC{' '}
                      {(parseFloat(previewW || '0') * parseFloat(unitPrice)).toFixed(2)}
                    </p>
                  </div>
                )}
              </>
            )}
          </Card>
        )}

        {/* Finishing Options */}
        {category && (
          <Card className="mx-4 sm:mx-0 p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span>✨</span> Finishing Options
                <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              </h2>
              <Button type="button" onClick={addFinishing} variant="outline" size="sm">
                + Add
              </Button>
            </div>

            {finishings.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Add optional finishing services like lamination, binding, cutting, etc.
              </p>
            )}

            {finishings.map((f, i) => (
              <div key={i} className="flex gap-3 items-end">
                <div className="flex-1">
                  <Label className="text-xs">Name</Label>
                  <Input
                    value={f.name}
                    onChange={(e) => updateFinishing(i, 'name', e.target.value)}
                    placeholder="e.g., Lamination"
                    className="mt-1 text-sm"
                  />
                </div>
                <div className="w-32">
                  <Label className="text-xs">Extra Price (GHC)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={f.price}
                    onChange={(e) => updateFinishing(i, 'price', e.target.value)}
                    placeholder="5.00"
                    className="mt-1 text-sm"
                  />
                </div>
                <Button
                  type="button"
                  onClick={() => removeFinishing(i)}
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:text-destructive mb-0.5"
                >
                  ✕
                </Button>
              </div>
            ))}
          </Card>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 mx-4 sm:mx-0">
          <Link href={`/dashboard/${businessId}/products`} className="flex-1">
            <Button type="button" variant="outline" className="w-full" disabled={loading}>
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            className="flex-1 bg-gradient-to-r from-primary to-accent"
            disabled={loading || !category}
          >
            {loading ? 'Creating...' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  )
}
