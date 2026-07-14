'use client'

import { use, useState, useEffect } from 'react'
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
  const [waNumber, setWaNumber] = useState('')
  const [bizPhone, setBizPhone] = useState('')
  const [bizEmail, setBizEmail] = useState('')

  useEffect(() => {
    fetch(`/api/business/${businessId}`)
      .then((r) => r.json())
      .then((data) => {
        setWaNumber((data.settings?.whatsappNumber || data.business?.phone || '').replace(/\D/g, ''))
        setBizPhone(data.business?.phone || '')
        setBizEmail(data.business?.email || '')
      })
  }, [businessId])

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
            <div className="flex gap-2 justify-center flex-wrap">
              {bizEmail && (
                <a href={`mailto:${bizEmail}`}>
                  <Button variant="outline" size="sm">📧 Email Us</Button>
                </a>
              )}
              {bizPhone && (
                <a href={`tel:${bizPhone}`}>
                  <Button variant="outline" size="sm">📞 Call Us</Button>
                </a>
              )}
              {waNumber && (
                <a
                  href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Hi, I need help tracking my order.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button size="sm" className="bg-[#25D366] hover:bg-[#20bd5a] text-white gap-1.5">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                    Chat on WhatsApp
                  </Button>
                </a>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
