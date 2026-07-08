'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'

const SUBSCRIPTION_PLANS = [
  {
    id: 'starter',
    name: 'Starter',
    price: 'GHC 5,000',
    period: '/month',
    features: [
      'Up to 3 staff members',
      '50 orders per month',
      '5GB storage',
      'Basic analytics',
      'Email support',
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    price: 'GHC 15,000',
    period: '/month',
    popular: true,
    features: [
      'Up to 10 staff members',
      'Unlimited orders',
      '50GB storage',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    price: 'GHC 30,000',
    period: '/month',
    features: [
      'Unlimited staff',
      'Unlimited orders',
      '200GB storage',
      'Advanced analytics',
      'Priority support',
      'Custom branding',
      'API access',
      'White label',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    features: [
      'Everything in Business',
      'Unlimited storage',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
      'Training & onboarding',
    ],
  },
]

export default function RegisterBusinessPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form data
  const [businessName, setBusinessName] = useState('')
  const [businessType, setBusinessType] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [country, setCountry] = useState('Nigeria')
  const [state, setState] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [currency, setCurrency] = useState('GHC')
  const [selectedPlan, setSelectedPlan] = useState('professional')

  const handleNext = () => {
    setError('')
    
    if (step === 1) {
      if (!businessName || !businessType || !email || !phone) {
        setError('Please fill in all required fields')
        return
      }
    }
    
    if (step === 2) {
      if (!country || !state || !city) {
        setError('Please fill in all location fields')
        return
      }
    }
    
    setStep(step + 1)
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/business/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: businessName,
          type: businessType,
          email,
          phone,
          whatsapp,
          country,
          state,
          city,
          address,
          currency,
          subscriptionPlan: selectedPlan,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to register business')
      }

      const business = await response.json()
      
      // Redirect to dashboard
      router.push(`/dashboard/${business.id}`)
    } catch (err: any) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-primary/5 to-secondary/5">
      {/* Header */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <Link href="/" className="text-2xl font-bold bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
            GraphicPro
          </Link>
        </div>
      </nav>

      <div className="mx-auto max-w-5xl px-4 py-12">
        {/* Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between max-w-2xl mx-auto">
            {[
              { num: 1, label: 'Business Info' },
              { num: 2, label: 'Location' },
              { num: 3, label: 'Choose Plan' },
            ].map((s, i) => (
              <div key={s.num} className="flex items-center flex-1">
                <div className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all ${
                      step >= s.num
                        ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {s.num}
                  </div>
                  <span className="text-sm mt-2 text-center">{s.label}</span>
                </div>
                {i < 2 && (
                  <div
                    className={`h-1 flex-1 mx-4 rounded transition-all ${
                      step > s.num ? 'bg-gradient-to-r from-primary to-accent' : 'bg-muted'
                    }`}
                  ></div>
                )}
              </div>
            ))}
          </div>
        </div>

        <Card className="p-8 shadow-2xl border-2 border-primary/20">
          {error && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/50 rounded-lg text-destructive">
              {error}
            </div>
          )}

          {/* Step 1: Business Information */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Business Information
                </h2>
                <p className="text-muted-foreground">
                  Tell us about your printing business
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <Label htmlFor="businessName">Business Name *</Label>
                  <Input
                    id="businessName"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Acme Printing Services"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="businessType">Business Type *</Label>
                  <select
                    id="businessType"
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background"
                  >
                    <option value="">Select type</option>
                    <option value="printing">Printing Services</option>
                    <option value="design">Graphic Design</option>
                    <option value="both">Design & Printing</option>
                    <option value="signage">Signage & Branding</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="currency">Currency *</Label>
                  <select
                    id="currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background"
                  >
                    <option value="GHC">Nigerian Naira (GHC)</option>
                    <option value="USD">US Dollar (USD)</option>
                    <option value="GHS">Ghanaian Cedi (GHS)</option>
                    <option value="KES">Kenyan Shilling (KES)</option>
                    <option value="ZAR">South African Rand (ZAR)</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="email">Business Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="info@acmeprinting.com"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="mt-2"
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="whatsapp">WhatsApp Number (Optional)</Label>
                  <Input
                    id="whatsapp"
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="mt-2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    For customer notifications
                  </p>
                </div>
              </div>

              <Button
                onClick={handleNext}
                className="w-full h-12 text-lg bg-gradient-to-r from-primary to-accent"
              >
                Continue →
              </Button>
            </div>
          )}

          {/* Step 2: Location */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Business Location
                </h2>
                <p className="text-muted-foreground">
                  Where is your business located?
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <Label htmlFor="country">Country *</Label>
                  <select
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="mt-2 w-full h-10 px-3 rounded-lg border border-input bg-background"
                  >
                    <option value="Nigeria">Nigeria</option>
                    <option value="Ghana">Ghana</option>
                    <option value="Kenya">Kenya</option>
                    <option value="South Africa">South Africa</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="state">State/Region *</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Lagos"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ikeja"
                    className="mt-2"
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="address">Street Address (Optional)</Label>
                  <textarea
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="123 Main Street, Suite 100"
                    className="mt-2 w-full min-h-[80px] px-3 py-2 rounded-lg border border-input bg-background"
                  />
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1"
                >
                  ← Back
                </Button>
                <Button
                  onClick={handleNext}
                  className="flex-1 bg-gradient-to-r from-primary to-accent"
                >
                  Continue →
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Choose Plan */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Choose Your Plan
                </h2>
                <p className="text-muted-foreground">
                  Start with a 14-day free trial, no credit card required
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {SUBSCRIPTION_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative p-6 rounded-xl border-2 text-left transition-all ${
                      selectedPlan === plan.id
                        ? 'border-primary bg-primary/5 shadow-lg shadow-primary/20'
                        : 'border-border hover:border-primary/50'
                    } ${plan.popular ? 'ring-2 ring-primary/50' : ''}`}
                  >
                    {plan.popular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-primary to-accent rounded-full text-xs font-semibold text-white">
                        Most Popular
                      </div>
                    )}
                    
                    <div className="mb-4">
                      <h3 className="font-bold text-xl mb-2">{plan.name}</h3>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-bold">{plan.price}</span>
                        <span className="text-sm text-muted-foreground">{plan.period}</span>
                      </div>
                    </div>

                    <ul className="space-y-2 text-sm">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-primary mt-0.5">✓</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>

              <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 text-sm">
                <p className="font-semibold mb-1">🎉 14-Day Free Trial</p>
                <p className="text-muted-foreground">
                  Try all features risk-free. Cancel anytime during the trial period with no charges.
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setStep(2)}
                  className="flex-1"
                  disabled={loading}
                >
                  ← Back
                </Button>
                <Button
                  onClick={handleSubmit}
                  className="flex-1 bg-gradient-to-r from-primary to-accent"
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Start Free Trial →'}
                </Button>
              </div>
            </div>
          )}
        </Card>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link href="/sign-in" className="text-primary hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  )
}
