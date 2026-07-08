'use client'

import { use, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import confetti from 'canvas-confetti'

export default function SubscriptionSuccessPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = use(params)
  const searchParams = useSearchParams()
  const router = useRouter()
  const reference = searchParams.get('reference')

  const [verifying, setVerifying] = useState(true)
  const [verified, setVerified] = useState(false)
  const [error, setError] = useState('')
  const [planDetails, setPlanDetails] = useState<any>(null)

  useEffect(() => {
    if (!reference) {
      setError('Invalid payment reference')
      setVerifying(false)
      return
    }

    verifyPayment()
  }, [reference])

  useEffect(() => {
    if (verified) {
      // Trigger confetti celebration
      const duration = 5000
      const end = Date.now() + duration

      const colors = ['#FF00FF', '#00FFFF', '#FF1493', '#7B68EE', '#FFD700']

      const frame = () => {
        confetti({
          particleCount: 3,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors,
        })
        confetti({
          particleCount: 3,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors,
        })

        if (Date.now() < end) {
          requestAnimationFrame(frame)
        }
      }
      frame()
    }
  }, [verified])

  const verifyPayment = async () => {
    try {
      const res = await fetch('/api/payments/subscription/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Payment verification failed')
      }

      if (data.success && data.verified) {
        setVerified(true)
        setPlanDetails(data)
      } else {
        setError('Payment could not be verified')
      }
    } catch (err: any) {
      setError(err.message)
    } finally {
      setVerifying(false)
    }
  }

  const getPlanName = (planId: string) => {
    const plans: Record<string, string> = {
      free: 'Free',
      basic: 'Basic',
      pro: 'Professional',
    }
    return plans[planId] || planId
  }

  if (verifying) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <Card className="p-12 bg-[#14141b] border-[#2a2a35] text-center max-w-md">
          <div className="text-6xl mb-6 animate-spin">⏳</div>
          <h1 className="text-2xl font-bold mb-2">Verifying Payment...</h1>
          <p className="text-muted-foreground">Please wait while we confirm your subscription</p>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4">
        <Card className="p-12 bg-[#14141b] border-destructive/50 text-center max-w-md">
          <div className="text-6xl mb-6">❌</div>
          <h1 className="text-2xl font-bold mb-2 text-destructive">Payment Failed</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Link href={`/dashboard/${businessId}/settings`}>
            <Button variant="outline" className="w-full">
              Return to Settings
            </Button>
          </Link>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] via-purple-950/20 to-cyan-950/20 flex items-center justify-center p-4 overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-pink-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <Card className="relative p-8 sm:p-12 bg-[#14141b]/90 backdrop-blur-xl border-2 border-primary/30 text-center max-w-2xl shadow-2xl shadow-primary/20">
        {/* Success Icon with Animation */}
        <div className="relative mb-6">
          <div className="text-8xl sm:text-9xl mb-4 animate-bounce">🎉</div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 text-6xl animate-ping opacity-50">✨</div>
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl sm:text-5xl font-bold mb-4 bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent animate-gradient">
          Congratulations! 🚀
        </h1>

        <p className="text-lg sm:text-xl text-muted-foreground mb-8">
          Your subscription has been successfully upgraded!
        </p>

        {/* Plan Details Card */}
        {planDetails && (
          <div className="bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-cyan-500/10 border-2 border-primary/30 rounded-2xl p-6 mb-8">
            <div className="grid gap-4 sm:grid-cols-2 text-left">
              <div>
                <div className="text-sm text-muted-foreground mb-1">New Plan</div>
                <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  {getPlanName(planDetails.planId)}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Amount Paid</div>
                <div className="text-2xl font-bold text-green-400">
                  ₵{planDetails.amount.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Unlocked */}
        <div className="bg-[#1a1a24] rounded-xl p-6 mb-8">
          <h3 className="text-lg font-semibold mb-4 flex items-center justify-center gap-2">
            <span>✨</span>
            What's Unlocked
            <span>✨</span>
          </h3>
          <ul className="space-y-2 text-left text-sm sm:text-base">
            <li className="flex items-center gap-3">
              <span className="text-green-400">✓</span>
              <span>Increased order limits</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-green-400">✓</span>
              <span>Advanced analytics & reports</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-green-400">✓</span>
              <span>Custom branding options</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="text-green-400">✓</span>
              <span>Priority customer support</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link href={`/dashboard/${businessId}`} className="flex-1">
            <Button className="w-full h-12 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 hover:from-purple-600 hover:via-pink-600 hover:to-cyan-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all">
              Go to Dashboard →
            </Button>
          </Link>
          <Link href={`/dashboard/${businessId}/settings`} className="flex-1">
            <Button variant="outline" className="w-full h-12 border-2 border-primary/50 hover:bg-primary/10">
              View Settings
            </Button>
          </Link>
        </div>

        {/* Footer Note */}
        <p className="text-xs text-muted-foreground mt-8">
          Your subscription will renew automatically every month. You can manage or cancel anytime in settings.
        </p>
      </Card>
    </div>
  )
}
