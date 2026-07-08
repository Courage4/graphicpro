'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Image from 'next/image'

interface Business {
  id: string
  name: string
  email: string
  phone: string
  whatsapp: string | null
  businessType: string
  subscriptionPlan: string
  country: string
  state: string
  city: string
  address: string | null
}

interface BusinessSettings {
  id: string
  logoUrl: string | null
  currency: string
  taxRate: string
  expressFeePct: string
  deliveryFeeFixed: string
  freeDeliveryThreshold: string | null
}

const SUBSCRIPTION_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: '₵',
    features: [
      '✅ Up to 50 orders/month',
      '✅ Basic product management',
      '✅ Email notifications',
      '❌ Custom branding',
      '❌ Advanced analytics',
      '❌ Priority support',
    ],
  },
  {
    id: 'basic',
    name: 'Basic',
    price: 49.99,
    currency: '₵',
    features: [
      '✅ Up to 500 orders/month',
      '✅ Full product management',
      '✅ Email & SMS notifications',
      '✅ Custom branding',
      '✅ Basic analytics',
      '❌ Priority support',
    ],
    popular: true,
  },
  {
    id: 'pro',
    name: 'Professional',
    price: 99.99,
    currency: '₵',
    features: [
      '✅ Unlimited orders',
      '✅ Full product management',
      '✅ Email, SMS & WhatsApp',
      '✅ Custom branding',
      '✅ Advanced analytics',
      '✅ Priority support',
      '✅ API access',
    ],
  },
]

export default function SettingsPageClient({
  businessId,
  initialBusiness,
  initialSettings,
}: {
  businessId: string
  initialBusiness: Business
  initialSettings: BusinessSettings | null
}) {
  const router = useRouter()
  const [business] = useState(initialBusiness)
  const [settings] = useState(initialSettings)
  const [loading, setLoading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  // Business info
  const [name, setName] = useState(business.name)
  const [email, setEmail] = useState(business.email)
  const [phone, setPhone] = useState(business.phone)
  const [whatsapp, setWhatsapp] = useState(business.whatsapp || '')
  const [address, setAddress] = useState(business.address || '')

  // Settings
  const [currency, setCurrency] = useState(settings?.currency || 'GHS')
  const [taxRate, setTaxRate] = useState(settings?.taxRate || '0')
  const [expressFeePct, setExpressFeePct] = useState(settings?.expressFeePct || '15')
  const [deliveryFeeFixed, setDeliveryFeeFixed] = useState(settings?.deliveryFeeFixed || '0')
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(settings?.freeDeliveryThreshold || '')
  const [logoUrl, setLogoUrl] = useState(settings?.logoUrl || '')

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB')
      return
    }

    setUploadingLogo(true)
    setError('')

    try {
      // Create form data
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', 'logos')

      // Upload to server
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        throw new Error('Failed to upload logo')
      }

      const data = await res.json()
      const newLogoUrl = data.url
      setLogoUrl(newLogoUrl)

      // Auto-save logo to database
      const saveRes = await fetch(`/api/business/${businessId}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logoUrl: newLogoUrl,
          currency,
          taxRate: parseFloat(taxRate) || 0,
          expressFeePct: parseFloat(expressFeePct) || 15,
          deliveryFeeFixed: parseFloat(deliveryFeeFixed) || 0,
          freeDeliveryThreshold: freeDeliveryThreshold ? parseFloat(freeDeliveryThreshold) : null,
        }),
      })

      if (!saveRes.ok) {
        throw new Error('Failed to save logo')
      }

      setSuccess('Logo uploaded and saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploadingLogo(false)
    }
  }

  const handleSaveBusinessInfo = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const res = await fetch(`/api/business/${businessId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          whatsapp: whatsapp || null,
          address: address || null,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to update business information')
      }

      setSuccess('Business information updated!')
      setTimeout(() => setSuccess(''), 3000)
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      console.log('Saving settings:', {
        logoUrl,
        currency,
        taxRate: parseFloat(taxRate),
        expressFeePct: parseFloat(expressFeePct),
        deliveryFeeFixed: parseFloat(deliveryFeeFixed),
        freeDeliveryThreshold: freeDeliveryThreshold ? parseFloat(freeDeliveryThreshold) : null,
      })

      const res = await fetch(`/api/business/${businessId}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logoUrl,
          currency,
          taxRate: parseFloat(taxRate),
          expressFeePct: parseFloat(expressFeePct),
          deliveryFeeFixed: parseFloat(deliveryFeeFixed),
          freeDeliveryThreshold: freeDeliveryThreshold ? parseFloat(freeDeliveryThreshold) : null,
        }),
      })

      const data = await res.json()
      console.log('Settings save response:', data)

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update settings')
      }

      setSuccess('Settings updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
      router.refresh()
    } catch (err: any) {
      console.error('Settings save error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleUpgradePlan = async (planId: string) => {
    setLoading(true)
    setError('')
    setSelectedPlan(planId)

    try {
      // If free plan, just update directly
      if (planId === 'free') {
        const res = await fetch(`/api/business/${businessId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscriptionPlan: planId,
          }),
        })

        if (!res.ok) {
          throw new Error('Failed to update subscription plan')
        }

        setSuccess(`Successfully changed to ${planId} plan!`)
        setShowUpgradeModal(false)
        setTimeout(() => setSuccess(''), 3000)
        router.refresh()
        return
      }

      // Initialize Paystack payment for paid plans
      const res = await fetch('/api/payments/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          planId,
          email: business.email,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to initialize payment')
      }

      const data = await res.json()

      if (data.success && data.authorization_url) {
        // Redirect to Paystack payment page
        window.location.href = data.authorization_url
      } else {
        throw new Error('Failed to get payment URL')
      }
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
      setSelectedPlan(null)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl sm:text-3xl font-bold">Settings</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2">Manage your business settings and preferences</p>
      </div>

      {error && (
        <div className="mx-4 sm:mx-0 p-3 sm:p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mx-4 sm:mx-0 p-3 sm:p-4 bg-green-500/10 border border-green-500/50 rounded-lg text-green-600 text-sm">
          {success}
        </div>
      )}

      {/* Logo Upload */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="text-xl sm:text-2xl">🎨</span>
          Business Logo
        </h2>
        
        <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
          <div className="flex-shrink-0 mx-auto sm:mx-0">
            {logoUrl ? (
              <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-lg border-2 border-primary/20 overflow-hidden">
                <Image
                  src={logoUrl}
                  alt="Business logo"
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted/30">
                <span className="text-3xl sm:text-4xl">🏢</span>
              </div>
            )}
          </div>

          <div className="flex-1 w-full">
            <Label htmlFor="logo" className="cursor-pointer">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-primary/50 hover:bg-primary/5 transition-colors text-sm">
                {uploadingLogo ? 'Uploading...' : '📤 Upload Logo'}
              </div>
            </Label>
            <Input
              id="logo"
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
              disabled={uploadingLogo}
            />
            <p className="text-xs sm:text-sm text-muted-foreground mt-2">
              Recommended: Square image, at least 400x400px
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Supported formats: PNG, JPG, JPEG, SVG (max 5MB)
            </p>
          </div>
        </div>
      </Card>

      {/* Business Information */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="text-xl sm:text-2xl">📋</span>
          Business Information
        </h2>
        
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <Label htmlFor="name" className="text-sm">Business Name *</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="email" className="text-sm">Email *</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="phone" className="text-sm">Phone *</Label>
            <Input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="whatsapp" className="text-sm">WhatsApp Number</Label>
            <Input
              id="whatsapp"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+234 800 000 0000"
              className="mt-2"
            />
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="address" className="text-sm">Business Address</Label>
            <textarea
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your business address"
              className="mt-2 w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background text-sm"
            />
          </div>
        </div>

        <Button
          onClick={handleSaveBusinessInfo}
          className="mt-4 sm:mt-6 w-full sm:w-auto bg-gradient-to-r from-primary to-accent"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Business Info'}
        </Button>
      </Card>

      {/* Pricing & Fees */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="text-xl sm:text-2xl">💰</span>
          Pricing & Fees
        </h2>
        
        <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
          <div>
            <Label htmlFor="currency" className="text-sm">Currency</Label>
            <select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
            >
              <option value="GHS">Ghanaian Cedi (GHS)</option>
              <option value="NGN">Nigerian Naira (NGN)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="KES">Kenyan Shilling (KES)</option>
              <option value="ZAR">South African Rand (ZAR)</option>
            </select>
          </div>

          <div>
            <Label htmlFor="taxRate" className="text-sm">Tax Rate (%)</Label>
            <Input
              id="taxRate"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
              placeholder="e.g., 5 for 5%"
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Leave at 0 to disable tax
            </p>
          </div>

          <div>
            <Label htmlFor="deliveryFeeFixed" className="text-sm">Delivery Fee (Fixed)</Label>
            <Input
              id="deliveryFeeFixed"
              type="number"
              step="0.01"
              min="0"
              value={deliveryFeeFixed}
              onChange={(e) => setDeliveryFeeFixed(e.target.value)}
              placeholder="e.g., 20.00"
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Flat rate for delivery
            </p>
          </div>

          <div>
            <Label htmlFor="freeDeliveryThreshold" className="text-sm">Free Delivery Threshold (Optional)</Label>
            <Input
              id="freeDeliveryThreshold"
              type="number"
              step="0.01"
              min="0"
              value={freeDeliveryThreshold}
              onChange={(e) => setFreeDeliveryThreshold(e.target.value)}
              placeholder="e.g., 500.00"
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Orders above this amount get free delivery
            </p>
          </div>

          <div>
            <Label htmlFor="expressFeePct" className="text-sm">Express Service Fee (%)</Label>
            <Input
              id="expressFeePct"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={expressFeePct}
              onChange={(e) => setExpressFeePct(e.target.value)}
              placeholder="e.g., 15 for 15%"
              className="mt-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Percentage added for express service
            </p>
          </div>
        </div>

        <Button
          onClick={handleSaveSettings}
          className="mt-4 sm:mt-6 w-full sm:w-auto bg-gradient-to-r from-primary to-accent"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </Card>

      {/* Subscription Info */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
          <span className="text-xl sm:text-2xl">💎</span>
          Subscription
        </h2>
        
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="p-4 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <div className="text-xs sm:text-sm text-muted-foreground mb-1">Current Plan</div>
            <div className="text-xl sm:text-2xl font-bold capitalize">{business.subscriptionPlan}</div>
          </div>

          <div className="p-4 rounded-lg bg-gradient-to-br from-secondary/10 to-primary/10 border border-secondary/20">
            <div className="text-xs sm:text-sm text-muted-foreground mb-1">Business Type</div>
            <div className="text-xl sm:text-2xl font-bold capitalize">{business.businessType}</div>
          </div>
        </div>

        <Button variant="outline" className="mt-4 sm:mt-6 w-full sm:w-auto" onClick={() => setShowUpgradeModal(true)}>
          Upgrade Plan →
        </Button>
      </Card>

      {/* Upgrade Modal */}
      {showUpgradeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#14141b] border-2 border-primary/30 rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-[#14141b] border-b border-primary/20 p-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
                  Choose Your Plan
                </h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Select the perfect plan for your business
                </p>
              </div>
              <button
                onClick={() => setShowUpgradeModal(false)}
                className="text-2xl hover:text-destructive transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Plans Grid */}
            <div className="p-6 grid gap-6 md:grid-cols-3">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const isCurrent = business.subscriptionPlan === plan.id
                const isDowngrade = SUBSCRIPTION_PLANS.findIndex(p => p.id === business.subscriptionPlan) > SUBSCRIPTION_PLANS.findIndex(p => p.id === plan.id)

                return (
                  <Card
                    key={plan.id}
                    className={`relative p-6 transition-all ${
                      plan.popular
                        ? 'border-2 border-primary shadow-lg shadow-primary/20 scale-105'
                        : 'border border-primary/20'
                    } ${isCurrent ? 'bg-primary/5' : ''}`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-primary to-accent rounded-full text-xs font-bold text-white shadow-lg">
                        ⭐ POPULAR
                      </div>
                    )}

                    {isCurrent && (
                      <div className="absolute -top-3 right-4 px-4 py-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full text-xs font-bold text-white shadow-lg">
                        ✓ CURRENT
                      </div>
                    )}

                    <div className="text-center mb-6">
                      <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                      <div className="flex items-baseline justify-center gap-1">
                        <span className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                          {plan.currency}{plan.price.toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground">/month</span>
                      </div>
                    </div>

                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature, idx) => (
                        <li key={idx} className="text-sm flex items-start gap-2">
                          <span className="flex-shrink-0">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      onClick={() => handleUpgradePlan(plan.id)}
                      disabled={loading || isCurrent}
                      className={`w-full ${
                        plan.popular
                          ? 'bg-gradient-to-r from-primary to-accent'
                          : ''
                      }`}
                      variant={isCurrent ? 'outline' : plan.popular ? 'default' : 'outline'}
                    >
                      {loading && selectedPlan === plan.id ? (
                        'Processing...'
                      ) : isCurrent ? (
                        'Current Plan'
                      ) : isDowngrade ? (
                        'Switch Plan'
                      ) : (
                        'Upgrade Now'
                      )}
                    </Button>
                  </Card>
                )
              })}
            </div>

            {/* Footer Note */}
            <div className="border-t border-primary/20 p-6 text-center">
              <p className="text-sm text-muted-foreground">
                💳 All plans are billed monthly. You can upgrade or downgrade at any time.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Need a custom plan? <span className="text-primary cursor-pointer hover:underline">Contact us</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
