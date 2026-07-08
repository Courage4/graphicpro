'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function TrackOrderLookupPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = use(params)
  const [orderNumber, setOrderNumber] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!orderNumber || !email) {
      setError('Please enter both order number and email')
      return
    }

    setLoading(true)
    
    try {
      const res = await fetch(`/api/orders/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber, email }),
      })

      if (res.ok) {
        const order = await res.json()
        // Redirect to order detail page
        window.location.href = `/${businessId}/track/${orderNumber}?email=${encodeURIComponent(email)}`
      } else {
        const data = await res.json()
        setError(data.error || 'Order not found')
      }
    } catch (err) {
      setError('Failed to lookup order')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Header */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <Link href={`/${businessId}`} className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            ← Back to Store
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-md px-4 py-20">
        <Card className="p-8 shadow-2xl border-2 border-primary/20">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">📦</div>
            <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Track Your Order
            </h1>
            <p className="text-muted-foreground">
              Enter your order details to see the current status
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleTrack} className="space-y-6">
            <div>
              <Label htmlFor="orderNumber" className="text-base">
                Order Number
              </Label>
              <Input
                id="orderNumber"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                placeholder="ORD-1234567890-ABC123"
                className="mt-2 h-12"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Found in your order confirmation email
              </p>
            </div>

            <div>
              <Label htmlFor="email" className="text-base">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="mt-2 h-12"
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                Email used when placing the order
              </p>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg bg-gradient-to-r from-primary to-accent shadow-lg hover:shadow-xl"
              disabled={loading}
            >
              {loading ? 'Searching...' : 'Track Order'}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Need help with your order?
            </p>
            <Link href={`/${businessId}`}>
              <Button variant="outline" className="w-full">
                Contact Support
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}
