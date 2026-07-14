import { Suspense } from 'react'
import SubscriptionSuccessPage from '@/components/pages/dashboard/subscription/subscription-success-page'

export default async function Page({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params
  return (
    <Suspense>
      <SubscriptionSuccessPage businessId={businessId} />
    </Suspense>
  )
}
