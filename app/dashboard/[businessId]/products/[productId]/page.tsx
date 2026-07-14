'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

type Spec = {
  pricingMode: 'area_based' | 'unit_based'
  unitPrice: string
  unit: 'sqft' | 'sqinch' | 'piece'
}

type Finishing = {
  id: string
  name: string
  description: string | null
  price: string
}

type Product = {
  id: string
  name: string
  category: string
  description: string | null
  basePrice: string
  minimumQuantity: number | null
  active: boolean
  specifications: Spec | null
  createdAt: string
}

export default function ProductDetailPage() {
  const router = useRouter()
  const { businessId, productId } = useParams<{ businessId: string; productId: string }>()

  const [product, setProduct] = useState<Product | null>(null)
  const [finishings, setFinishings] = useState<Finishing[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  // Preview state
  const [previewW, setPreviewW] = useState('2')
  const [previewH, setPreviewH] = useState('3')
  const [previewQty, setPreviewQty] = useState('100')
  const [selectedFinishings, setSelectedFinishings] = useState<string[]>([])

  useEffect(() => {
    async function load() {
      try {
        const [matRes, finRes] = await Promise.all([
          fetch(`/api/materials?businessId=${businessId}`),
          fetch(`/api/materials/${productId}/finishings`),
        ])
        const materials: Product[] = await matRes.json()
        const found = materials.find((m) => m.id === productId)
        if (!found) { setError('Product not found'); setLoading(false); return }
        setProduct(found)
        const fins: Finishing[] = await finRes.json()
        setFinishings(fins)
      } catch {
        setError('Failed to load product')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [businessId, productId])

  const handleDelete = async () => {
    if (!confirm('Delete this product? This cannot be undone.')) return
    setDeleting(true)
    try {
      const res = await fetch(`/api/materials/${productId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      router.push(`/dashboard/${businessId}/products`)
      router.refresh()
    } catch {
      setError('Failed to delete product')
      setDeleting(false)
    }
  }

  const toggleFinishing = (id: string) => {
    setSelectedFinishings((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="mx-4 sm:mx-0 p-6 text-center space-y-4">
        <p className="text-destructive">{error || 'Product not found'}</p>
        <Link href={`/dashboard/${businessId}/products`}>
          <Button variant="outline">← Back to Products</Button>
        </Link>
      </div>
    )
  }

  const spec = product.specifications
  const isAreaBased = spec?.pricingMode === 'area_based'
  const unitPrice = parseFloat(spec?.unitPrice ?? product.basePrice ?? '0')
  const unitLabel = spec?.unit === 'sqft' ? 'sq ft' : spec?.unit === 'sqinch' ? 'sq inch' : 'piece'

  // Calculate preview price
  const finishingExtra = finishings
    .filter((f) => selectedFinishings.includes(f.id))
    .reduce((sum, f) => sum + parseFloat(f.price), 0)

  let previewBase = 0
  if (isAreaBased) {
    const area = parseFloat(previewW || '0') * parseFloat(previewH || '0')
    previewBase = area * unitPrice
  } else {
    previewBase = parseFloat(previewQty || '0') * unitPrice
  }
  const previewTotal = previewBase + finishingExtra

  const categoryLabel = product.category.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 sm:px-0">
        <div className="flex items-center gap-4">
          <Link href={`/dashboard/${businessId}/products`}>
            <Button variant="ghost" size="sm">← Back</Button>
          </Link>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{product.name}</h1>
            <p className="text-sm text-muted-foreground mt-1 capitalize">{categoryLabel}</p>
          </div>
        </div>
        <div className="flex gap-2 px-4 sm:px-0">
          <Link href={`/dashboard/${businessId}/products/${productId}/edit`}>
            <Button variant="outline" size="sm">✏️ Edit</Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={deleting}
            className="text-destructive hover:text-destructive border-destructive/30 hover:border-destructive"
          >
            {deleting ? 'Deleting...' : '🗑️ Delete'}
          </Button>
        </div>
      </div>

      {error && (
        <div className="mx-4 sm:mx-0 p-3 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2 px-4 sm:px-0">
        {/* Left: Product Info */}
        <div className="space-y-6">
          {/* Pricing Info */}
          <Card className="p-5 space-y-4">
            <h2 className="font-semibold text-lg flex items-center gap-2">💰 Pricing</h2>

            <div className="flex items-end gap-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Unit Price</p>
                <p className="text-3xl font-bold text-primary">GHC {unitPrice.toFixed(2)}</p>
              </div>
              <p className="text-muted-foreground mb-1">per {unitLabel}</p>
            </div>

            {isAreaBased && (
              <div className="p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg text-sm text-muted-foreground">
                Customer enters their own <strong className="text-foreground">width × height</strong> — price is
                calculated as <code className="bg-muted px-1 rounded">W × H × GHC {unitPrice.toFixed(2)}</code>
              </div>
            )}

            {!isAreaBased && (
              <div className="p-3 bg-green-500/5 border border-green-500/20 rounded-lg text-sm text-muted-foreground">
                Customer enters <strong className="text-foreground">quantity</strong> — price is calculated as{' '}
                <code className="bg-muted px-1 rounded">qty × GHC {unitPrice.toFixed(2)}</code>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 pt-2 border-t text-sm">
              <div>
                <p className="text-muted-foreground">Min Quantity</p>
                <p className="font-semibold">{product.minimumQuantity ?? 1}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Status</p>
                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                  product.active ? 'bg-green-500/10 text-green-600' : 'bg-gray-500/10 text-gray-500'
                }`}>
                  {product.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </Card>

          {/* Description */}
          {product.description && (
            <Card className="p-5">
              <h2 className="font-semibold mb-2">📝 Description</h2>
              <p className="text-sm text-muted-foreground">{product.description}</p>
            </Card>
          )}

          {/* Finishing Options */}
          <Card className="p-5 space-y-3">
            <h2 className="font-semibold text-lg flex items-center gap-2">✨ Finishing Options</h2>
            {finishings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No finishing options added.</p>
            ) : (
              <div className="space-y-2">
                {finishings.map((f) => (
                  <div key={f.id} className="flex items-center justify-between p-3 border rounded-lg text-sm">
                    <div>
                      <p className="font-medium">{f.name}</p>
                      {f.description && <p className="text-xs text-muted-foreground">{f.description}</p>}
                    </div>
                    <p className="font-semibold text-primary">+GHC {parseFloat(f.price).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Live Price Calculator */}
        <div>
          <Card className="p-5 space-y-5 sticky top-24">
            <h2 className="font-semibold text-lg flex items-center gap-2">🧮 Price Calculator</h2>
            <p className="text-xs text-muted-foreground">
              This is how customers will see their price calculated.
            </p>

            {isAreaBased ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Width ({spec?.unit === 'sqft' ? 'ft' : 'in'})</Label>
                    <Input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={previewW}
                      onChange={(e) => setPreviewW(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs">Height ({spec?.unit === 'sqft' ? 'ft' : 'in'})</Label>
                    <Input
                      type="number"
                      min="0.1"
                      step="0.1"
                      value={previewH}
                      onChange={(e) => setPreviewH(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  Area: {(parseFloat(previewW || '0') * parseFloat(previewH || '0')).toFixed(2)} {unitLabel}
                </div>
              </div>
            ) : (
              <div>
                <Label className="text-xs">Quantity (pieces)</Label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={previewQty}
                  onChange={(e) => setPreviewQty(e.target.value)}
                  className="mt-1"
                />
              </div>
            )}

            {finishings.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs">Add Finishing</Label>
                {finishings.map((f) => (
                  <label key={f.id} className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={selectedFinishings.includes(f.id)}
                      onChange={() => toggleFinishing(f.id)}
                      className="rounded"
                    />
                    <span>{f.name}</span>
                    <span className="ml-auto text-muted-foreground">+GHC {parseFloat(f.price).toFixed(2)}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {isAreaBased
                    ? `${previewW} × ${previewH} ${unitLabel} × GHC ${unitPrice.toFixed(2)}`
                    : `${previewQty} pcs × GHC ${unitPrice.toFixed(2)}`}
                </span>
                <span>GHC {previewBase.toFixed(2)}</span>
              </div>
              {finishingExtra > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Finishing</span>
                  <span>+GHC {finishingExtra.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span className="text-primary">GHC {previewTotal.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
