import { Suspense } from 'react'
import OrderPageContent from '@/components/pages/store/order/order-page'

export default async function OrderPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return (
    <Suspense>
      <OrderPageContent businessId={businessId} />
    </Suspense>
  )
}
