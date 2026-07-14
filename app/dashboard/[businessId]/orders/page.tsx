import OrdersPage from '@/components/pages/dashboard/orders/orders-page'

export default async function Page({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <OrdersPage businessId={businessId} />
}
